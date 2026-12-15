import fs from 'fs';
import path from 'path';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export interface UploadResult {
  url: string;
  filename: string;
  size: number;
  storageType: 'local' | 'r2';
  contentType: string;
}

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/mp4',
};

let s3ClientInstance: S3Client | null = null;

function getS3Client(): S3Client | null {
  const r2AccountId = process.env.R2_ACCOUNT_ID;
  const r2AccessKey = process.env.R2_ACCESS_KEY_ID;
  const r2SecretKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!r2AccountId || !r2AccessKey || !r2SecretKey) return null;

  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({
      region: 'auto',
      endpoint: `https://${r2AccountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: r2AccessKey,
        secretAccessKey: r2SecretKey,
      },
    });
  }
  return s3ClientInstance;
}

/**
 * Universal Storage Adapter
 * - Local filesystem storage (default for zero-configuration development & on-premise)
 * - Cloudflare R2 / AWS S3 (activates automatically when R2/S3 environment variables are provided)
 */
export async function uploadAsset(
  buffer: Buffer,
  originalName: string,
  subfolder: 'fonts' | 'graphics' | 'music' | 'photos' | 'videos' | 'thumbnails' | 'backgrounds' = 'graphics'
): Promise<UploadResult> {
  const ext = path.extname(originalName).toLowerCase();
  const cleanBase = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${cleanBase}_${Date.now().toString(36)}${ext}`;
  const contentType = MIME_MAP[ext] || 'application/octet-stream';

  const r2Bucket = process.env.R2_BUCKET_NAME;
  const r2PublicDomain = process.env.R2_PUBLIC_URL || process.env.NEXT_PUBLIC_R2_URL;
  const s3 = getS3Client();

  // 1. Cloudflare R2 mode (if configured)
  if (r2Bucket && s3) {
    try {
      const key = `${subfolder}/${filename}`;
      await s3.send(
        new PutObjectCommand({
          Bucket: r2Bucket,
          Key: key,
          Body: buffer,
          ContentType: contentType,
        })
      );

      const publicUrl = r2PublicDomain
        ? `${r2PublicDomain.replace(/\/+$/, '')}/${key}`
        : `https://${r2Bucket}.${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${key}`;

      return {
        url: publicUrl,
        filename,
        size: buffer.length,
        storageType: 'r2',
        contentType,
      };
    } catch (err) {
      console.warn('R2 upload failed, falling back to local filesystem storage:', err);
    }
  }

  // 2. High-Performance Local Filesystem Storage (Default)
  const uploadDir = path.join(process.cwd(), 'public', 'assets', 'uploads', subfolder);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const filePath = path.join(uploadDir, filename);
  fs.writeFileSync(filePath, buffer);

  const publicUrl = `/assets/uploads/${subfolder}/${filename}`;

  return {
    url: publicUrl,
    filename,
    size: buffer.length,
    storageType: 'local',
    contentType,
  };
}

export interface PresignedUploadResult {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  filename: string;
  contentType: string;
}

/**
 * Generate a Presigned PUT URL for direct browser-to-R2 upload.
 * Bypasses Vercel's 4.5MB serverless request body limit.
 */
export async function createPresignedUploadUrl(
  originalName: string,
  subfolder: 'fonts' | 'graphics' | 'music' | 'photos' | 'videos' | 'thumbnails' = 'graphics',
  expiresInSeconds = 300,
  contentLength?: number
): Promise<PresignedUploadResult> {
  const r2Bucket = process.env.R2_BUCKET_NAME;
  const r2PublicDomain = process.env.R2_PUBLIC_URL || process.env.NEXT_PUBLIC_R2_URL;
  const s3 = getS3Client();

  if (!r2Bucket || !s3) {
    throw new Error('Cloudflare R2 chưa được cấu hình (thiếu R2_ACCOUNT_ID / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY / R2_BUCKET_NAME).');
  }

  const ext = path.extname(originalName).toLowerCase();
  const cleanBase = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${cleanBase}_${Date.now().toString(36)}${ext}`;
  const contentType = MIME_MAP[ext] || 'application/octet-stream';
  const key = `${subfolder}/${filename}`;

  const command = new PutObjectCommand({
    Bucket: r2Bucket,
    Key: key,
    ContentType: contentType,
    ...(typeof contentLength === 'number' && contentLength > 0
      ? { ContentLength: Math.trunc(contentLength) }
      : {}),
  });

  const uploadUrl = await getSignedUrl(
    s3 as unknown as Parameters<typeof getSignedUrl>[0],
    command as unknown as Parameters<typeof getSignedUrl>[1],
    { expiresIn: expiresInSeconds }
  );
  const publicUrl = r2PublicDomain
    ? `${r2PublicDomain.replace(/\/+$/, '')}/${key}`
    : `https://${r2Bucket}.${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${key}`;

  return {
    uploadUrl,
    publicUrl,
    key,
    filename,
    contentType,
  };
}
