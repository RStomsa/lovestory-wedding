import { beforeEach, describe, expect, it, mock } from 'bun:test';
import { NextRequest } from 'next/server';

// In-memory store for isolated webhook & order fulfillment tests
const ordersMap = new Map<string, any>();
const transactionsMap = new Map<string, any>();
const fulfilledCalls: Array<{ orderId: string; amount: number; txnId: string }> = [];

mock.module('@/lib/prisma', () => ({
  default: {
    transaction: {
      findUnique: async ({ where }: any) => transactionsMap.get(where.providerTxnId) ?? null,
      create: async ({ data }: any) => {
        transactionsMap.set(data.providerTxnId, data);
        return data;
      },
    },
    order: {
      findUnique: async ({ where }: any) => ordersMap.get(where.code) ?? null,
    },
  },
}));

const actualConfig = await import('@/lib/payments/config');

mock.module('@/lib/payments/config', () => ({
  ...actualConfig,
  PAYMENT_CONFIG: {
    ...actualConfig.PAYMENT_CONFIG,
    sepayApiKey: 'test-sepay-secret-key',
    bankId: 'MB',
    bankAccount: '0123456789',
    bankName: 'LOVESTORY',
    hasConfiguredBank: true,
  },
}));

const actualFulfillment = await import('@/lib/payments/fulfillment');

mock.module('@/lib/payments/fulfillment', () => ({
  computeSiteLifecycleForPlan: actualFulfillment.computeSiteLifecycleForPlan,
  fulfillOrderAtomically: async (orderId: string, txnAudit: any) => {
    fulfilledCalls.push({
      orderId,
      amount: txnAudit.amount,
      txnId: txnAudit.providerTxnId,
    });
    const order = Array.from(ordersMap.values()).find((o) => o.id === orderId);
    if (order?.status === 'PAID') {
      return { alreadyPaid: true, orderCode: order.code, userName: 'Test User' };
    }
    if (order) order.status = 'PAID';
    transactionsMap.set(txnAudit.providerTxnId, txnAudit);
    return { alreadyPaid: false, orderCode: order?.code || 'UNKNOWN', userName: 'Test User' };
  },
}));

const { POST: sepayWebhookPost } = await import('@/app/api/payments/sepay/webhook/route');

function makeWebhookRequest(body: unknown, apiKey?: string): NextRequest {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey !== undefined) {
    headers['Authorization'] = `Apikey ${apiKey}`;
  }
  return new NextRequest('http://localhost:3000/api/payments/sepay/webhook', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('SePay Payment Webhook & Order Processing', () => {
  beforeEach(() => {
    ordersMap.clear();
    transactionsMap.clear();
    fulfilledCalls.length = 0;
  });

  it('rejects malformed JSON payload with 400', async () => {
    const res = await sepayWebhookPost(makeWebhookRequest('{bad-json', 'test-sepay-secret-key'));
    expect(res.status).toBe(400);
  });

  it('rejects unauthorized webhook with missing or invalid API key (401)', async () => {
    const resMissing = await sepayWebhookPost(makeWebhookRequest({ id: '1', transferAmount: 50000 }));
    expect(resMissing.status).toBe(401);

    const resWrong = await sepayWebhookPost(
      makeWebhookRequest({ id: '1', transferAmount: 50000 }, 'wrong-key')
    );
    expect(resWrong.status).toBe(401);
  });

  it('records unmatched transfer without fulfilling any order', async () => {
    const res = await sepayWebhookPost(
      makeWebhookRequest(
        {
          id: 'TXN_UNMATCHED_1',
          transferAmount: 50000,
          content: 'CHUYEN TIEN CAFE',
          accountNumber: '0123456789',
        },
        'test-sepay-secret-key'
      )
    );
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.success).toBe(false);
    expect(fulfilledCalls.length).toBe(0);
    expect(transactionsMap.has('TXN_UNMATCHED_1')).toBe(true);
  });

  it('rejects underpayment (transferAmount < order.amount) without activating order', async () => {
    ordersMap.set('LS50_ABCD1234', {
      id: 'ord-1',
      code: 'LS50_ABCD1234',
      amount: 50000,
      status: 'PENDING',
    });

    const res = await sepayWebhookPost(
      makeWebhookRequest(
        {
          id: 'TXN_UNDERPAY_1',
          transferAmount: 30000,
          content: 'Thanh toan LS50_ABCD1234',
          accountNumber: '0123456789',
        },
        'test-sepay-secret-key'
      )
    );
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(fulfilledCalls.length).toBe(0);
    expect(ordersMap.get('LS50_ABCD1234').status).toBe('PENDING');
  });

  it('activates order atomically on valid payment and remains idempotent on duplicate webhook', async () => {
    ordersMap.set('LS200_FF001122', {
      id: 'ord-vip',
      code: 'LS200_FF001122',
      amount: 200000,
      status: 'PENDING',
    });

    const payload = {
      id: 'TXN_VIP_999',
      transferAmount: 200000,
      content: 'MBVCB LS200_FF001122 VIP',
      accountNumber: '0123456789',
    };

    const firstRes = await sepayWebhookPost(makeWebhookRequest(payload, 'test-sepay-secret-key'));
    const firstJson = await firstRes.json();
    expect(firstRes.status).toBe(200);
    expect(firstJson.success).toBe(true);
    expect(fulfilledCalls.length).toBe(1);
    expect(ordersMap.get('LS200_FF001122').status).toBe('PAID');

    // Duplicate retry with same transaction id must be idempotent
    const secondRes = await sepayWebhookPost(makeWebhookRequest(payload, 'test-sepay-secret-key'));
    const secondJson = await secondRes.json();
    expect(secondRes.status).toBe(200);
    expect(secondJson.success).toBe(true);
    expect(fulfilledCalls.length).toBe(1);
  });

  it('matches and fulfills LSAD_ add-on service orders via SePay webhook', async () => {
    ordersMap.set('LSAD_3C8E9A12', {
      id: 'ord-addon-1',
      code: 'LSAD_3C8E9A12',
      amount: 150000,
      status: 'PENDING',
    });

    const res = await sepayWebhookPost(
      makeWebhookRequest(
        {
          id: 'TXN_ADDON_1',
          transferAmount: 150000,
          content: 'Chuyen khoan LSAD_3C8E9A12 ten mien',
          accountNumber: '0123456789',
        },
        'test-sepay-secret-key'
      )
    );
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(fulfilledCalls.length).toBe(1);
    expect(fulfilledCalls[0].orderId).toBe('ord-addon-1');
    expect(ordersMap.get('LSAD_3C8E9A12').status).toBe('PAID');
  });

  it('matches and fulfills new Phase 1 plan codes LS399_, LS899_ and LS1990_', async () => {
    const cases = [
      { code: 'LS399_A1B2C3D4', amount: 399000, id: 'ord-399' },
      { code: 'LS899_E5F6A7B8', amount: 899000, id: 'ord-899' },
      { code: 'LS1990_C9D0E1F2', amount: 1990000, id: 'ord-1990' },
    ];

    for (const c of cases) {
      ordersMap.set(c.code, {
        id: c.id,
        code: c.code,
        amount: c.amount,
        status: 'PENDING',
      });

      const res = await sepayWebhookPost(
        makeWebhookRequest(
          {
            id: `TXN_${c.id}`,
            transferAmount: c.amount,
            content: `MBVCB chuyen tien ${c.code} thanh toan`,
            accountNumber: '0123456789',
          },
          'test-sepay-secret-key'
        )
      );
      const json = await res.json();
      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(ordersMap.get(c.code).status).toBe('PAID');
    }

    expect(fulfilledCalls.map((f) => f.orderId)).toEqual(['ord-399', 'ord-899', 'ord-1990']);
  });
});
