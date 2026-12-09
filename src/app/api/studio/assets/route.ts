import { NextResponse } from 'next/server';
import {
  getAllSystemFonts,
  getAllSystemGraphics,
  getGraphicFolders,
  getAllSystemMusic,
  getCustomBackgrounds,
} from '@/lib/systemAssetsService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [fonts, graphics, folders, backgrounds] = await Promise.all([
      getAllSystemFonts(),
      getAllSystemGraphics(),
      getGraphicFolders(),
      getCustomBackgrounds(false),
    ]);
    const music = getAllSystemMusic();

    return NextResponse.json({
      success: true,
      fonts,
      graphics,
      folders,
      music,
      backgrounds,
    });
  } catch (error) {
    console.error('Error fetching studio assets:', error);
    return NextResponse.json({ error: 'Lỗi tải tài nguyên studio' }, { status: 500 });
  }
}
