export interface StudioCaptureOptions {
  node: HTMLElement;
  canvasWidth: number;
  canvasHeight: number;
  backgroundColor?: string;
  screen1Only?: boolean;
  scale?: number;
  outputFormat?: 'png' | 'jpeg';
  quality?: number;
}

const TRANSPARENT_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('FileReader failed'));
    reader.readAsDataURL(blob);
  });
}

async function fetchExternalImageAsDataUrl(url: string, cache: Map<string, string>): Promise<string | false> {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return false;

  if (typeof window !== 'undefined') {
    if (url.startsWith('/') || url.startsWith(window.location.origin)) {
      return false;
    }
  }

  if (!/^https?:\/\//i.test(url)) return false;

  const cached = cache.get(url);
  if (cached) return cached;

  try {
    const directRes = await fetch(url, {
      mode: 'cors',
      credentials: 'omit',
      signal: AbortSignal.timeout(3500),
    });
    if (directRes.ok) {
      const dataUrl = await blobToDataUrl(await directRes.blob());
      if (dataUrl.startsWith('data:')) {
        cache.set(url, dataUrl);
        return dataUrl;
      }
    }
  } catch {
    // Fall back to same-origin proxy below
  }

  try {
    const proxyRes = await fetch(`/api/studio/proxy-image?url=${encodeURIComponent(url)}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (proxyRes.ok) {
      const dataUrl = await blobToDataUrl(await proxyRes.blob());
      if (dataUrl.startsWith('data:')) {
        cache.set(url, dataUrl);
        return dataUrl;
      }
    }
  } catch {
    // Let placeholder handle unavailable image
  }

  return false;
}

/**
 * Captures the Studio canvas at true 1:1 logical pixels regardless of current zoom/scroll,
 * isolating Screen 1 cleanly when capturing thumbnails and proxying cross-origin images.
 */
export async function captureStudioCanvasImage({
  node,
  canvasWidth,
  canvasHeight,
  backgroundColor = '#ffffff',
  screen1Only = false,
  scale = 1.5,
  outputFormat = screen1Only ? 'jpeg' : 'png',
  quality = 0.88,
}: StudioCaptureOptions): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 1500)),
      ]);
      await new Promise((r) => setTimeout(r, 80));
    } catch {
      // Proceed if fonts API rejects
    }
  }

  const { domToPng } = await import('modern-screenshot');
  const safeW = Math.max(100, Math.round(canvasWidth || 500));
  const safeFullH = Math.min(10000, Math.max(100, Math.round(canvasHeight || 850)));
  const targetH = screen1Only ? Math.min(850, safeFullH) : safeFullH;
  const assetCache = new Map<string, string>();

  const pngDataUrl = await domToPng(node, {
    width: safeW,
    height: targetH,
    scale,
    backgroundColor,
    timeout: 25000,
    style: {
      width: `${safeW}px`,
      height: `${targetH}px`,
      overflow: 'hidden',
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
    },
    fetch: {
      placeholderImage: TRANSPARENT_PIXEL,
    },
    fetchFn: (url) => fetchExternalImageAsDataUrl(url, assetCache),
    filter: (el) => {
      if (el instanceof HTMLElement) {
        if (
          el.getAttribute('data-export-ignore') === 'true' ||
          el.classList?.contains('moveable-control-box') ||
          el.classList?.contains('moveable-line') ||
          el.classList?.contains('moveable-control') ||
          el.classList?.contains('moveable-guideline') ||
          el.getAttribute('data-moveable') ||
          el.classList?.contains('selection-toolbar')
        ) {
          return false;
        }
        if (screen1Only && el.getAttribute('data-canvas-element') === 'true') {
          const elTop = parseFloat(el.style.top || '0');
          if (Number.isFinite(elTop) && elTop >= targetH + 24) {
            return false;
          }
        }
      }
      return true;
    },
    onCloneNode: (clonedRoot) => {
      if (!(clonedRoot instanceof HTMLElement)) return;
      // Ensure animated elements capture fully visible and sticky fixed backgrounds stay anchored
      const allChildren = clonedRoot.querySelectorAll<HTMLElement>('*');
      allChildren.forEach((child) => {
        if (child.style.position === 'sticky') {
          child.style.position = 'absolute';
          child.style.top = '0px';
          child.style.left = '0px';
          child.style.width = `${safeW}px`;
          child.style.height = `${targetH}px`;
        }
        if (
          child.className &&
          typeof child.className === 'string' &&
          (child.className.includes('anim-') || child.className.includes('animate-'))
        ) {
          child.style.animation = 'none';
          child.style.opacity = '1';
        }
      });
    },
  });

  if (outputFormat !== 'jpeg') {
    return pngDataUrl;
  }

  // Re-encode capture as crisp compact JPEG (keeps multi-screen longThumbnail light & fast to upload)
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const outW = Math.round(safeW * scale);
        const outH = Math.round(targetH * scale);
        const off = document.createElement('canvas');
        off.width = outW;
        off.height = outH;
        const ctx = off.getContext('2d');
        if (!ctx) {
          resolve(pngDataUrl);
          return;
        }
        ctx.fillStyle = backgroundColor || '#ffffff';
        ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(img, 0, 0, outW, outH);
        resolve(off.toDataURL('image/jpeg', quality));
      } catch {
        resolve(pngDataUrl);
      }
    };
    img.onerror = () => resolve(pngDataUrl);
    img.src = pngDataUrl;
  });
}
