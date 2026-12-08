import { NextRequest, NextResponse } from 'next/server';
import { execFile } from 'child_process';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';
import { getCurrentUser } from '@/lib/auth/session';

const execFileAsync = promisify(execFile);

export const dynamic = 'force-dynamic';

function isBlockedPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function clampFloat(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function resolveRustToolInvocation(): { command: string; prefixArgs: string[] } {
  const toolsBin = path.join(
    process.cwd(),
    'tools',
    'lovestory-tools',
    'target',
    'release',
    'lovestory-tools.exe'
  );
  const unixReleaseBin = path.join(
    process.cwd(),
    'tools',
    'lovestory-tools',
    'target',
    'release',
    'lovestory-tools'
  );
  const devBin = path.join(
    process.cwd(),
    'tools',
    'lovestory-tools',
    'target',
    'debug',
    'lovestory-tools.exe'
  );
  const unixDevBin = path.join(
    process.cwd(),
    'tools',
    'lovestory-tools',
    'target',
    'debug',
    'lovestory-tools'
  );

  for (const candidate of [toolsBin, unixReleaseBin, devBin, unixDevBin]) {
    if (fs.existsSync(/*turbopackIgnore: true*/ candidate)) {
      return { command: candidate, prefixArgs: [] };
    }
  }

  return {
    command: 'cargo',
    prefixArgs: ['run', '--manifest-path', 'tools/lovestory-tools/Cargo.toml', '--'],
  };
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Chỉ Quản trị viên mới được sử dụng công cụ hệ thống' },
        { status: 403 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action : '';
    const { command, prefixArgs } = resolveRustToolInvocation();

    if (action === 'crawl') {
      const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
      let parsedUrl: URL;
      try {
        parsedUrl = new URL(rawUrl);
      } catch {
        return NextResponse.json(
          { success: false, error: 'URL không hợp lệ' },
          { status: 400 }
        );
      }

      if (
        (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') ||
        isBlockedPrivateHost(parsedUrl.hostname)
      ) {
        return NextResponse.json(
          { success: false, error: 'URL không được phép truy cập (chỉ hỗ trợ HTTP/HTTPS công khai)' },
          { status: 400 }
        );
      }

      const concurrency = clampInt(body.concurrency, 16, 1, 32);
      const outputDir = path.join(process.cwd(), 'public', 'assets', 'crawled');

      const { stdout, stderr } = await execFileAsync(
        command,
        [
          ...prefixArgs,
          'crawl',
          '--url',
          parsedUrl.toString(),
          '--output',
          outputDir,
          '--concurrency',
          String(concurrency),
        ],
        { cwd: process.cwd(), timeout: 120_000 }
      );

      return NextResponse.json({
        success: true,
        message: 'Cào template & stock tự động thành công!',
        output: stdout,
        logs: stderr,
      });
    }

    if (action === 'compress') {
      const publicRoot = path.resolve(process.cwd(), 'public');
      const rawInputPath = typeof body.inputPath === 'string' ? body.inputPath.trim() : '';
      const relativeWithinPublic = rawInputPath.replace(/^[/\\]*public[/\\]*/i, '');
      const targetInput = relativeWithinPublic
        ? path.resolve(/*turbopackIgnore: true*/ publicRoot, relativeWithinPublic)
        : path.join(/*turbopackIgnore: true*/ publicRoot, 'assets', 'wedding', 'photos');

      if (!targetInput.startsWith(publicRoot + path.sep) && targetInput !== publicRoot) {
        return NextResponse.json(
          { success: false, error: 'Đường dẫn ảnh đầu vào phải nằm trong thư mục public/' },
          { status: 400 }
        );
      }

      const maxWidth = clampInt(body.maxWidth, 1920, 100, 6000);
      const quality = clampInt(body.quality, 85, 10, 100);
      const outputDir = path.join(publicRoot, 'assets', 'compressed');

      const { stdout, stderr } = await execFileAsync(
        command,
        [
          ...prefixArgs,
          'compress',
          '--input',
          targetInput,
          '--output',
          outputDir,
          '--max-width',
          String(maxWidth),
          '--quality',
          String(quality),
        ],
        { cwd: process.cwd(), timeout: 120_000 }
      );

      return NextResponse.json({
        success: true,
        message: 'Nén ảnh cưới đa luồng thành công!',
        output: stdout,
        logs: stderr,
      });
    }

    if (action === 'export-print') {
      const rawSlug = typeof body.templateSlug === 'string' && body.templateSlug.trim()
        ? body.templateSlug.trim()
        : 'envelope-chamomile';

      if (!/^[a-zA-Z0-9_-]{1,100}$/.test(rawSlug)) {
        return NextResponse.json(
          { success: false, error: 'Mã templateSlug không hợp lệ' },
          { status: 400 }
        );
      }

      const widthMm = clampFloat(body.widthMm, 148, 30, 1000);
      const heightMm = clampFloat(body.heightMm, 210, 30, 1000);
      const bleedMm = clampFloat(body.bleedMm, 3, 0, 30);

      const outputPdf = path.join(
        process.cwd(),
        'public',
        'assets',
        'prints',
        `${rawSlug}_300dpi_print.pdf`
      );

      const templateJson = path.join(
        process.cwd(),
        'src',
        'data',
        'harvested_templates',
        `${rawSlug}.json`
      );

      const args = [...prefixArgs, 'export-print'];
      if (fs.existsSync(/*turbopackIgnore: true*/ templateJson)) {
        args.push('--template', templateJson);
      }
      args.push(
        '--output',
        outputPdf,
        '--width-mm',
        String(widthMm),
        '--height-mm',
        String(heightMm),
        '--bleed-mm',
        String(bleedMm)
      );

      const { stdout, stderr } = await execFileAsync(command, args, {
        cwd: process.cwd(),
        timeout: 120_000,
      });

      return NextResponse.json({
        success: true,
        message: 'Xuất file in ấn 300 DPI CMYK thành công!',
        pdfUrl: `/assets/prints/${rawSlug}_300dpi_print.pdf`,
        output: stdout,
        logs: stderr,
      });
    }

    return NextResponse.json(
      { success: false, error: 'Hành động không hợp lệ' },
      { status: 400 }
    );
  } catch (err: unknown) {
    console.error('Tools API error:', err);
    const errorMessage = err instanceof Error ? err.message : 'Lỗi xử lý công cụ Rust';
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
