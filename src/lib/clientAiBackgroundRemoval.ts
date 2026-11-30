/**
 * Client-Side AI Background Removal using @imgly/background-removal
 * Runs 100% locally in user's browser via WebAssembly & ONNX Runtime (Zero server cost, zero Vercel timeout)
 */

export interface BgRemovalProgress {
  phase: 'init' | 'model' | 'processing' | 'done';
  percent: number;
  message?: string;
}

export async function removeImageBackgroundClient(
  imageSource: string | Blob | File,
  onProgress?: (progress: BgRemovalProgress) => void
): Promise<string> {
  onProgress?.({ phase: 'init', percent: 5, message: 'Đang khởi động AI...' });

  const { removeBackground } = await import('@imgly/background-removal');

  // Convert string URL/dataURL to blob if needed
  let blob: Blob;
  if (typeof imageSource === 'string') {
    onProgress?.({ phase: 'init', percent: 10, message: 'Đang nạp ảnh...' });
    const res = await fetch(imageSource);
    blob = await res.blob();
  } else {
    blob = imageSource;
  }

  onProgress?.({ phase: 'model', percent: 25, message: 'Đang nạp mô hình AI...' });

  const resultBlob = await removeBackground(blob, {
    output: { format: 'image/png' },
    progress: (key: string, current: number, total: number) => {
      if (key.startsWith('fetch:')) {
        const pct = total > 0 ? Math.round((current / total) * 50) : 25;
        onProgress?.({
          phase: 'model',
          percent: 25 + pct,
          message: `Đang tải mô hình tách nền (${Math.min(75, 25 + pct)}%)...`,
        });
      } else if (key.startsWith('compute:')) {
        const pct = total > 0 ? Math.round((current / Math.max(1, total)) * 25) : 15;
        onProgress?.({
          phase: 'processing',
          percent: 75 + pct,
          message: 'AI đang bóc tách chủ thể...',
        });
      }
    },
  });

  onProgress?.({ phase: 'done', percent: 100, message: 'Đã tách nền thành công!' });

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(resultBlob);
  });
}
