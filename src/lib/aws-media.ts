import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const DEFAULT_REGION = "ap-south-1";
const DEFAULT_CDN_URL = "https://d2ingrwsiy1sc2.cloudfront.net";

let cachedS3Client: S3Client | null = null;

function getAwsRegion(): string {
  return (
    process.env.DAMI_AWS_REGION?.trim() ||
    process.env.AWS_REGION?.trim() ||
    DEFAULT_REGION
  );
}

export function getAwsMediaBucket(): string {
  return (
    process.env.DAMI_AWS_S3_BUCKET?.trim() ||
    process.env.AWS_S3_BUCKET?.trim() ||
    ""
  );
}

export function isAwsMediaConfigured(): boolean {
  return Boolean(getAwsMediaBucket());
}

export function getMediaCdnBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_AWS_MEDIA_CDN_URL?.trim();
  return (configured || DEFAULT_CDN_URL).replace(/\/+$/, "");
}

export function buildAwsMediaUrl(storageKey: string): string {
  const cleanKey = storageKey.replace(/^\/+/, "");
  return `${getMediaCdnBaseUrl()}/${cleanKey}`;
}

export function getS3Client(): S3Client {
  if (cachedS3Client) return cachedS3Client;

  const damiAccessKeyId = process.env.DAMI_AWS_ACCESS_KEY_ID?.trim();
  const damiSecretAccessKey = process.env.DAMI_AWS_SECRET_ACCESS_KEY?.trim();
  const envAccessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
  const envSecretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
  const envSessionToken = process.env.AWS_SESSION_TOKEN?.trim();

  const credentials =
    damiAccessKeyId && damiSecretAccessKey
      ? {
          accessKeyId: damiAccessKeyId,
          secretAccessKey: damiSecretAccessKey,
        }
      : envAccessKeyId && envSecretAccessKey && !envSessionToken
        ? {
            accessKeyId: envAccessKeyId,
            secretAccessKey: envSecretAccessKey,
          }
        : undefined;

  cachedS3Client = new S3Client({
    region: getAwsRegion(),
    ...(credentials ? { credentials } : {}),
  });

  return cachedS3Client;
}

export async function uploadBufferToS3({
  buffer,
  key,
  contentType,
  cacheControl = "public, max-age=31536000, immutable",
}: {
  buffer: Buffer;
  key: string;
  contentType: string;
  cacheControl?: string;
}): Promise<{ key: string; url: string }> {
  const bucket = getAwsMediaBucket();
  if (!bucket) {
    throw new Error("AWS_S3_BUCKET is not configured.");
  }

  const cleanKey = key.replace(/^\/+/, "");
  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: cleanKey,
      Body: buffer,
      ContentType: contentType,
      CacheControl: cacheControl,
    })
  );

  return {
    key: cleanKey,
    url: buildAwsMediaUrl(cleanKey),
  };
}

export async function deleteObjectFromS3(key: string): Promise<void> {
  const bucket = getAwsMediaBucket();
  if (!bucket) {
    throw new Error("AWS_S3_BUCKET is not configured.");
  }

  const cleanKey = key.replace(/^\/+/, "");
  const client = getS3Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: cleanKey,
    })
  );
}
