import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { PAYMENT_CONFIG } from '@/lib/payments/config';
import { fulfillOrderAtomically } from '@/lib/payments/fulfillment';

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
  try {
    const rawText = await request.text();
    let body: Record<string, unknown> = {};
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    // 1. Verify API Key / Authorization (fail-closed in production)
    const authHeader = request.headers.get('authorization') || request.headers.get('x-api-key');
    if (PAYMENT_CONFIG.sepayApiKey) {
      const token = (authHeader || '').replace(/^(Bearer|Apikey)\s+/i, '').trim();
      if (!token || !timingSafeMatch(token, PAYMENT_CONFIG.sepayApiKey)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'SePay API key not configured' }, { status: 500 });
    }

    // Deterministic fallback hash instead of Date.now() so duplicate retries remain idempotent
    const rawId = body.id ?? body.referenceCode;
    const txnId = rawId
      ? String(rawId)
      : `SEPAY_HASH_${crypto.createHash('sha256').update(rawText).digest('hex').slice(0, 24)}`;
    const transferAmount = Number(body.transferAmount || 0);
    const content = String(body.content || body.description || '');
    const bankAccount = String(body.accountNumber || '');

    // 2. Idempotency Check: Prevent duplicate webhook processing
    const existingTxn = await prisma.transaction.findUnique({
      where: { providerTxnId: txnId },
    });

    if (existingTxn) {
      return NextResponse.json({
        success: true,
        message: 'Giao dịch đã được ghi nhận trước đó',
      });
    }

    // 3. Match Order Code from transfer content (e.g., LS399_7B92, LS899_10A4, LS1990_55C1, LS50_ABCD, LS200_FF00, LSTP_89F1, LSAD_3C8E)
    // Legacy prefixes LS50_/LS200_ remain matched so historical pending orders still fulfill.
    const match = content.match(
      /(LS1990_[A-Z0-9]+|LS399_[A-Z0-9]+|LS899_[A-Z0-9]+|LS200_[A-Z0-9]+|LS50_[A-Z0-9]+|LSTP_[A-Z0-9]+|LSAD_[A-Z0-9]+)/i
    );
    if (!match) {
      await prisma.transaction.create({
        data: {
          provider: 'sepay',
          providerTxnId: txnId,
          bankAccount,
          amount: transferAmount,
          transferContent: content,
          rawPayload: rawText,
        },
      });

      return NextResponse.json({
        success: false,
        message: 'Không tìm thấy mã đơn hàng hợp lệ trong nội dung chuyển khoản',
      });
    }

    const orderCode = match[1].toUpperCase();

    // 4. Find matching order
    const order = await prisma.order.findUnique({
      where: { code: orderCode },
    });

    if (!order) {
      await prisma.transaction.create({
        data: {
          provider: 'sepay',
          providerTxnId: txnId,
          bankAccount,
          amount: transferAmount,
          transferContent: content,
          rawPayload: rawText,
        },
      });

      return NextResponse.json({
        success: false,
        message: `Không tìm thấy đơn hàng mã ${orderCode}`,
      });
    }

    // 5. Verify transfer amount
    if (transferAmount < order.amount) {
      await prisma.transaction.create({
        data: {
          orderId: order.id,
          provider: 'sepay',
          providerTxnId: txnId,
          bankAccount,
          amount: transferAmount,
          transferContent: content,
          rawPayload: rawText,
        },
      });

      return NextResponse.json({
        success: false,
        message: `Số tiền chuyển khoản (${transferAmount}) thấp hơn số tiền đơn hàng (${order.amount})`,
      });
    }

    // 6. Atomically Activate Order, Upgrade User & Unlock User Sites
    const result = await fulfillOrderAtomically(order.id, {
      provider: 'sepay',
      providerTxnId: txnId,
      bankAccount,
      amount: transferAmount,
      transferContent: content,
      rawPayload: rawText,
    });

    if (result.alreadyPaid) {
      return NextResponse.json({
        success: true,
        message: `Đơn hàng ${result.orderCode} đã được thanh toán trước đó`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Đã kích hoạt tự động thành công đơn hàng ${result.orderCode} cho ${result.userName}`,
    });
  } catch (error) {
    console.error('SePay webhook error:', error);
    return NextResponse.json({ error: 'Lỗi xử lý webhook' }, { status: 500 });
  }
}
