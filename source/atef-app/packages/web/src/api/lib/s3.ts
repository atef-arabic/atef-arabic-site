import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: false,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
});

export const publicUrl = (key: string) =>
  `https://${process.env.S3_BUCKET}.t3.tigrisfiles.io/${key}`;

export function managedMediaKey(value: string) {
  if (/^(videos|pdfs)\/[\w.-]+$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.origin !== new URL(publicUrl("")).origin) return null;
    const key = decodeURIComponent(url.pathname.slice(1));
    return /^(videos|pdfs)\/[\w.-]+$/.test(key) ? key : null;
  } catch {
    return null;
  }
}

export async function lessonMediaUrl(value: string | null, expiresAt: Date | null = null) {
  if (!value) return null;
  const key = managedMediaKey(value);
  if (!key) return value;
  const now = new Date();
  const expiresIn = expiresAt ? Math.min(7200, Math.floor((expiresAt.getTime() - now.getTime()) / 1000)) : 7200;
  if (expiresIn < 1) return null;
  return getSignedUrl(s3, new GetObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    ResponseCacheControl: "private, no-store",
  }), { expiresIn, signingDate: now });
}
