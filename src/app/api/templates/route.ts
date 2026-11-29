import { NextResponse } from 'next/server';
import { getAllCatalogTemplatesAsync } from '@/lib/templatesService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const templates = await getAllCatalogTemplatesAsync();
    return NextResponse.json({ success: true, templates });
  } catch (error) {
    console.error('Fetch public templates error:', error);
    return NextResponse.json({ error: 'Lỗi nạp templates' }, { status: 500 });
  }
}
