import { afterAll, beforeAll, describe, expect, it } from 'bun:test';

const runIntegration = Boolean(
  process.env.TEST_DATABASE_URL || process.env.RUN_PG_INTEGRATION_TESTS === 'true'
);

if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const RUN_ID = `it_pg_${Date.now().toString(36)}`;

describe.skipIf(!runIntegration)('PostgreSQL Payment Fulfillment & Cron Integration', () => {
  let prisma: (typeof import('@/lib/prisma'))['default'];
  let fulfillOrderAtomically: (typeof import('@/lib/payments/fulfillment'))['fulfillOrderAtomically'];
  let runSiteLifecycleSweep: (typeof import('@/lib/siteLifecycleSweep'))['runSiteLifecycleSweep'];

  const createdUserIds: string[] = [];
  const createdTemplateIds: string[] = [];

  beforeAll(async () => {
    prisma = (await import('@/lib/prisma')).default;
    ({ fulfillOrderAtomically } = await import('@/lib/payments/fulfillment'));
    ({ runSiteLifecycleSweep } = await import('@/lib/siteLifecycleSweep'));
  });

  afterAll(async () => {
    if (!prisma) return;
    await prisma.transaction
      .deleteMany({ where: { providerTxnId: { startsWith: RUN_ID } } })
      .catch(() => {});
    await prisma.order
      .deleteMany({ where: { userId: { in: createdUserIds } } })
      .catch(() => {});
    await prisma.userPurchasedTemplate
      .deleteMany({ where: { userId: { in: createdUserIds } } })
      .catch(() => {});
    await prisma.site
      .deleteMany({ where: { ownerId: { in: createdUserIds } } })
      .catch(() => {});
    await prisma.user
      .deleteMany({ where: { id: { in: createdUserIds } } })
      .catch(() => {});
    await prisma.template
      .deleteMany({ where: { id: { in: createdTemplateIds } } })
      .catch(() => {});
  });

  async function createFixtureUserAndSite(suffix: string, overrides?: {
    plan?: string;
    planExpiresAt?: Date | null;
    siteStatus?: string;
    maxViews?: number;
    activeExpiresAt?: Date | null;
    backupExpiresAt?: Date | null;
  }) {
    const tplId = `${RUN_ID}_tpl_${suffix}`;
    createdTemplateIds.push(tplId);
    await prisma.template.create({
      data: {
        id: tplId,
        name: `Test Template ${suffix}`,
        slug: tplId,
        description: 'Integration test template',
        tier: 'VIP',
        price: 30000,
        thumbnail: '/test.png',
      },
    });

    const user = await prisma.user.create({
      data: {
        email: `${RUN_ID}_${suffix}@example.com`,
        name: `Test User ${suffix}`,
        plan: overrides?.plan ?? 'FREE',
        planExpiresAt: overrides?.planExpiresAt ?? null,
      },
    });
    createdUserIds.push(user.id);

    const site = await prisma.site.create({
      data: {
        slug: `${RUN_ID}-site-${suffix}`,
        ownerId: user.id,
        templateId: tplId,
        title: `Test Site ${suffix}`,
        status: overrides?.siteStatus ?? 'ACTIVE',
        maxViews: overrides?.maxViews ?? 300,
        activeExpiresAt: overrides?.activeExpiresAt ?? new Date(Date.now() + 10 * DAY_MS),
        backupExpiresAt: overrides?.backupExpiresAt ?? new Date(Date.now() + 40 * DAY_MS),
        draftData: '{}',
      },
    });

    return { user, site, templateId: tplId };
  }

  it('1. activates ANNUAL_50K and syncs user sites to planExpiresAt', async () => {
    const { user, site } = await createFixtureUserAndSite('annual');
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        code: `${RUN_ID}_LS50_1`,
        type: 'PLAN_ANNUAL_50K',
        amount: 50000,
        status: 'PENDING',
      },
    });

    const res = await fulfillOrderAtomically(order.id, {
      provider: 'sepay',
      providerTxnId: `${RUN_ID}_TXN_1`,
      amount: 50000,
    });
    expect(res.alreadyPaid).toBe(false);

    const updatedUser = await prisma.user.findUnique({ where: { id: user.id } });
    const updatedSite = await prisma.site.findUnique({ where: { id: site.id } });
    expect(updatedUser?.plan).toBe('ANNUAL_50K');
    expect(updatedUser?.planExpiresAt).not.toBeNull();
    expect(updatedSite?.maxViews).toBe(-1);
    expect(updatedSite?.activeExpiresAt?.getTime()).toBe(updatedUser?.planExpiresAt?.getTime());
  });

  it('2. activates LIFETIME_VIP_200K and removes all view and expiry limits', async () => {
    const { user, site } = await createFixtureUserAndSite('vip');
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        code: `${RUN_ID}_LS200_2`,
        type: 'PLAN_LIFETIME_VIP_200K',
        amount: 200000,
        status: 'PENDING',
      },
    });

    await fulfillOrderAtomically(order.id, {
      provider: 'sepay',
      providerTxnId: `${RUN_ID}_TXN_2`,
      amount: 200000,
    });

    const updatedUser = await prisma.user.findUnique({ where: { id: user.id } });
    const updatedSite = await prisma.site.findUnique({ where: { id: site.id } });
    expect(updatedUser?.plan).toBe('LIFETIME_VIP_200K');
    expect(updatedUser?.planExpiresAt).toBeNull();
    expect(updatedSite?.maxViews).toBe(-1);
    expect(updatedSite?.activeExpiresAt).toBeNull();
    expect(updatedSite?.backupExpiresAt).toBeNull();
  });

  it('3. fulfills SINGLE_TEMPLATE_VIP by recording UserPurchasedTemplate', async () => {
    const { user, templateId } = await createFixtureUserAndSite('single');
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        code: `${RUN_ID}_LSTP_3`,
        type: 'SINGLE_TEMPLATE_VIP',
        targetItemId: templateId,
        amount: 30000,
        status: 'PENDING',
      },
    });

    await fulfillOrderAtomically(order.id, {
      provider: 'sepay',
      providerTxnId: `${RUN_ID}_TXN_3`,
      amount: 30000,
    });

    const purchase = await prisma.userPurchasedTemplate.findUnique({
      where: { userId_templateId: { userId: user.id, templateId } },
    });
    expect(purchase).not.toBeNull();
    expect(purchase?.pricePaid).toBe(30000);
  });

  it('4. stacks +365 days onto existing planExpiresAt on early ANNUAL_50K renewal', async () => {
    const existingExpiry = new Date(Date.now() + 100 * DAY_MS);
    const { user } = await createFixtureUserAndSite('renew', {
      plan: 'ANNUAL_50K',
      planExpiresAt: existingExpiry,
    });

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        code: `${RUN_ID}_LS50_4`,
        type: 'PLAN_ANNUAL_50K',
        amount: 50000,
        status: 'PENDING',
      },
    });

    await fulfillOrderAtomically(order.id, {
      provider: 'sepay',
      providerTxnId: `${RUN_ID}_TXN_4`,
      amount: 50000,
    });

    const updatedUser = await prisma.user.findUnique({ where: { id: user.id } });
    expect(updatedUser?.planExpiresAt?.getTime()).toBe(existingExpiry.getTime() + 365 * DAY_MS);
  });

  it('5. preserves upgraded VIP site when runSiteLifecycleSweep runs concurrently', async () => {
    const { user, site } = await createFixtureUserAndSite('concurrent', {
      activeExpiresAt: new Date(Date.now() - 1000),
      backupExpiresAt: new Date(Date.now() + 20 * DAY_MS),
    });

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        code: `${RUN_ID}_LS200_5`,
        type: 'PLAN_LIFETIME_VIP_200K',
        amount: 200000,
        status: 'PENDING',
      },
    });

    await Promise.all([
      fulfillOrderAtomically(order.id, {
        provider: 'sepay',
        providerTxnId: `${RUN_ID}_TXN_5`,
        amount: 200000,
      }),
      runSiteLifecycleSweep(new Date()),
    ]);

    const finalSite = await prisma.site.findUnique({ where: { id: site.id } });
    expect(finalSite?.status).toBe('ACTIVE');
    expect(finalSite?.maxViews).toBe(-1);
    expect(finalSite?.activeExpiresAt).toBeNull();
  });

  it('6. handles replayed fulfillOrderAtomically calls idempotently', async () => {
    const { user } = await createFixtureUserAndSite('replay');
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        code: `${RUN_ID}_LS50_6`,
        type: 'PLAN_ANNUAL_50K',
        amount: 50000,
        status: 'PENDING',
      },
    });

    const first = await fulfillOrderAtomically(order.id, {
      provider: 'sepay',
      providerTxnId: `${RUN_ID}_TXN_6A`,
      amount: 50000,
    });
    const second = await fulfillOrderAtomically(order.id, {
      provider: 'sepay',
      providerTxnId: `${RUN_ID}_TXN_6B`,
      amount: 50000,
    });

    expect(first.alreadyPaid).toBe(false);
    expect(second.alreadyPaid).toBe(true);
  });

  it('7. restores EXPIRED_BACKUP site back to ACTIVE on upgrade', async () => {
    const { user, site } = await createFixtureUserAndSite('restore', {
      siteStatus: 'EXPIRED_BACKUP',
      activeExpiresAt: new Date(Date.now() - 5 * DAY_MS),
      backupExpiresAt: new Date(Date.now() + 25 * DAY_MS),
    });

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        code: `${RUN_ID}_LS200_7`,
        type: 'PLAN_LIFETIME_VIP_200K',
        amount: 200000,
        status: 'PENDING',
      },
    });

    await fulfillOrderAtomically(order.id, {
      provider: 'sepay',
      providerTxnId: `${RUN_ID}_TXN_7`,
      amount: 200000,
    });

    const restoredSite = await prisma.site.findUnique({ where: { id: site.id } });
    expect(restoredSite?.status).toBe('ACTIVE');
    expect(restoredSite?.maxViews).toBe(-1);
    expect(restoredSite?.activeExpiresAt).toBeNull();
  });
});
