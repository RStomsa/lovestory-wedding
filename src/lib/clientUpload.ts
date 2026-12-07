export type UploadSubfolder = 'fonts' | 'graphics' | 'music' | 'photos' | 'videos' | 'thumbnails';

export interface DirectUploadResult {
  url: string;
  filename: string;
  key: string;
  size: number;
  storageType: 'r2';
}

/**
 * Upload a File directly from the browser to Cloudflare R2 using a Presigned PUT URL.
 * Does not send file bytes through Vercel Serverless Functions.
 */
export async function uploadFileDirectToR2(
  file: File,
  subfolder: UploadSubfolder = 'photos'
): Promise<DirectUploadResult> {
  const presignRes = await fetch('/api/storage/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: file.name,
      size: file.size,
      subfolder,
    }),
  });

  const presignData = await presignRes.json();
  if (!presignRes.ok || !presignData.uploadUrl) {
    throw new Error(presignData.error || 'Không thể lấy URL upload R2');
  }

  const putRes = await fetch(presignData.uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': presignData.contentType || file.type || 'application/octet-stream',
    },
    body: file,
  });

  if (!putRes.ok) {
    throw new Error(`Upload trực tiếp lên R2 thất bại (${putRes.status})`);
  }

  return {
    url: presignData.publicUrl,
    filename: presignData.filename,
    key: presignData.key,
    size: file.size,
    storageType: 'r2',
  };
}
