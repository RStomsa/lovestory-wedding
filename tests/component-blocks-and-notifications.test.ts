import { describe, expect, it } from 'bun:test';
import { normalizeBlockElements } from '@/lib/componentBlocksService';
import { buildEmailHtml } from '@/lib/notifications';
import type { CanvasElement } from '@/components/editor/studio/studioTypes';

describe('normalizeBlockElements (Component Blocks)', () => {
  it('shifts vertical coordinates relative to y=0 and computes block height', () => {
    const sample: CanvasElement[] = [
      { id: 'el-1', type: 'text', x: 50, y: 420, width: 400, height: 60, zIndex: 1 } as CanvasElement,
      { id: 'el-2', type: 'image', x: 50, y: 500, width: 400, height: 220, zIndex: 2 } as CanvasElement,
    ];

    const { normalized, width, height } = normalizeBlockElements(sample);
    expect(normalized[0].y).toBe(0);
    expect(normalized[1].y).toBe(80);
    expect(height).toBe(300);
    expect(width).toBe(500);
  });

  it('returns safe default dimensions for empty element list', () => {
    const { normalized, width, height } = normalizeBlockElements([]);
    expect(normalized).toEqual([]);
    expect(width).toBe(500);
    expect(height).toBe(300);
  });
});

describe('buildEmailHtml (Notifications & Branding)', () => {
  it('renders LoveStory branded HTML and escapes user-provided HTML tags', () => {
    const html = buildEmailHtml({
      title: 'Thanh Toán <script>alert(1)</script>',
      greeting: 'Xin chào Minh & Lan,',
      bodyLines: ['Đơn hàng LS50_12345678 đã kích hoạt.'],
      ctaLabel: 'Mở Dashboard',
      ctaUrl: 'https://lovestory.vn/dashboard',
    });

    expect(html).toContain('LoveStory Wedding &amp; Events');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>');
    expect(html.toLowerCase()).not.toContain('cinelove');
  });
});
