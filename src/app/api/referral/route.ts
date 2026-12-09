import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `LS${suffix}`;
}

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        referralCode: true,
        _count: { select: { referrals: true } },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let referralCode = user.referralCode;
    if (!referralCode) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const candidate = generateReferralCode();
        try {
          const updated = await prisma.user.update({
            where: { id: user.id },
            data: { referralCode: candidate },
            select: { referralCode: true },
          });
          referralCode = updated.referralCode;
          break;
        } catch {
          // retry on rare unique collision
        }
      }
    }

    return NextResponse.json({
      success: true,
      referralCode,
      referralCount: user._count.referrals,
      discountPercent: 10,
    });
  } catch (error) {
    console.error('Referral GET error:', error);
    return NextResponse.json({ error: 'Không thể lấy mã giới thiệu' }, { status: 500 });
  }
}
