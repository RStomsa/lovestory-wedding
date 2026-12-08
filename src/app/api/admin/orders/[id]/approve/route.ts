import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { fulfillOrderAtomically } from '@/lib/payments/fulfillment';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return NextResponse.json({ error: 'Không tìm thấy đơn hàng' }, { status: 404 });
    }

    if (order.status === 'PAID') {
      return NextResponse.json({ error: 'Đơn hàng này đã được thanh toán trước đó' }, { status: 400 });
    }

    const now = new Date();
    const result = await fulfillOrderAtomically(order.id, {
      provider: 'manual_admin',
      providerTxnId: `MANUAL_${admin.id}_${order.id}`,
      amount: order.amount,
      transferContent: `Admin ${admin.name} duyệt thủ công đơn ${order.code}`,
      rawPayload: JSON.stringify({ approvedBy: admin.email, date: now.toISOString() }),
    });

    if (result.alreadyPaid) {
      return NextResponse.json({ error: 'Đơn hàng này đã được thanh toán trước đó' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: `Đã kích hoạt thành công đơn hàng ${result.orderCode} cho ${result.userName}`,
    });
  } catch (error) {
    console.error('Approve order error:', error);
    return NextResponse.json({ error: 'Lỗi duyệt đơn hàng' }, { status: 500 });
  }
}
