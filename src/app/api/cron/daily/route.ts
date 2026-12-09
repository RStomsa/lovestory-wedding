import { NextRequest, NextResponse } from 'next/server';
import { GET as handleSweepGet, POST as handleSweepPost } from '@/app/api/cron/sites-sweep/route';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return handleSweepGet(request);
}

export async function POST(request: NextRequest) {
  return handleSweepPost(request);
}
