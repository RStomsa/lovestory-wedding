import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { notifyNewRsvp } from '@/lib/notifications';
import { rateLimit } from '@/lib/security/rateLimit';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const limited = rateLimit(request, { bucket: 'rsvp-ip', limit: 10, windowMs: 10 * 60_000 });
    if (limited) return limited;

    const { slug } = await params;
    const body = await request.json();

    // Honeypot chống bot spam: nếu trường ẩn `website` có dữ liệu thì giả lập thành công mà không ghi DB
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ success: true });
    }
    const rawGuestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
    const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const rawEventTarget = typeof body.eventTarget === 'string' ? body.eventTarget.trim() : '';

    if (!rawGuestName) {
      return NextResponse.json({ error: 'Vui lòng nhập tên khách mời' }, { status: 400 });
    }

    if (rawGuestName.length > 120 || rawPhone.length > 30 || rawEventTarget.length > 120) {
      return NextResponse.json({ error: 'Thông tin khách mời vượt quá độ dài cho phép' }, { status: 400 });
    }

    const site = await prisma.site.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        status: true,
        owner: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    if (!site) {
      return NextResponse.json({ error: 'Không tìm thấy thiệp cưới' }, { status: 404 });
    }

    if (site.status === 'ARCHIVED') {
      return NextResponse.json(
        { error: 'Thiệp cưới này đã đóng xác nhận tham dự' },
        { status: 403 }
      );
    }

    const parsedParty = Number(body.partySize);
    const safePartySize = Number.isFinite(parsedParty)
      ? Math.min(50, Math.max(1, Math.round(parsedParty)))
      : 1;

    const rsvp = await prisma.rsvpResponse.create({
      data: {
        siteId: site.id,
        guestName: rawGuestName,
        phone: rawPhone || null,
        attending: Boolean(body.attending),
        partySize: safePartySize,
        eventTarget: rawEventTarget || null,
      },
    });

    if (site.owner) {
      void notifyNewRsvp({
        userId: site.owner.id,
        email: site.owner.email,
        phone: site.owner.phone,
        userName: site.owner.name,
        siteId: site.id,
        siteTitle: site.title,
        rsvpId: rsvp.id,
        guestName: rsvp.guestName,
        attending: rsvp.attending,
        partySize: rsvp.partySize,
      }).catch(() => {});
    }

    return NextResponse.json({ success: true, rsvp });
  } catch (error) {
    console.error('RSVP submit error:', error);
    return NextResponse.json({ error: 'Lỗi gửi xác nhận tham dự' }, { status: 500 });
  }
}
