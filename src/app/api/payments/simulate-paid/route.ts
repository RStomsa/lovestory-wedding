import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth/session';
import { fulfillOrderAtomically } from '@/lib/payments/fulfillment';

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { orderCode } = await request.json();

    if (!orderCode) {
      return NextResponse.json({ error: 'Thiếu mã đơn hàng' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { code: orderCode },
    });

    if (!order) {
      return NextResponse.json({ error: `Không tìm thấy đơn ${orderCode}` }, { status: 404 });
    }

    const now = new Date();
    const result = await fulfillOrderAtomically(order.id, {
      provider: 'dev_simulator',
      providerTxnId: `SIM_${order.code}`,
      bankAccount: 'DEV_TEST_BANK',
      amount: order.amount,
      transferContent: `Giả lập thanh toán thành công cho ${order.code}`,
      rawPayload: JSON.stringify({ mode: 'simulation', timestamp: now.toISOString() }),
    });

    if (result.alreadyPaid) {
      return NextResponse.json({
        success: true,
        message: 'Đơn hàng này đã được thanh toán trước đó',
      });
    }

    return NextResponse.json({
      success: true,
      message: `Giả lập thanh toán thành công! Đã kích hoạt gói cho ${result.userName}`,
    });
  } catch (error) {
    console.error('Simulate payment error:', error);
    return NextResponse.json({ error: 'Lỗi giả lập thanh toán' }, { status: 500 });
  }
}
