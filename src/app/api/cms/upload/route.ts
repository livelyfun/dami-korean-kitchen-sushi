import { NextRequest, NextResponse } from "next/server";
import { isAwsMediaConfigured, uploadBufferToS3 } from "@/lib/aws-media";
import { getSql } from "@/lib/db";
import { requireCmsMutation } from "@/lib/auth";
import { parseFormData } from "@/lib/http";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
  safeErrorResponse,
  validateUploadedFile,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export async function POST(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const ip = getClientIp(req);
  const rl = checkRateLimit("cms-upload", ip, 20, 10 * 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSec,
      "Upload limit reached. Please wait a few minutes and try again."
    );
  }

  if (!isAwsMediaConfigured()) {
    return NextResponse.json(
      { ok: false, error: "AWS S3 media storage is not configured." },
      { status: 500 }
    );
  }

  const parsedForm = await parseFormData(req);
  if (!parsedForm.ok) return parsedForm.response;

  try {
    const formData = parsedForm.data;
    const file = formData.get("file");
    const altTextRaw = String(formData.get("altText") || "").trim().slice(0, 200);
    const keyRaw = String(
      formData.get("storageKey") || formData.get("publicId") || ""
    ).trim();

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Please attach an image or video file." },
        { status: 400 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const fileCheck = validateUploadedFile(file, buffer);
    if (!fileCheck.ok) {
      return NextResponse.json(
        { ok: false, error: fileCheck.error },
        { status: 400 }
      );
    }

    const mime = (file.type || "").toLowerCase();
    const ext = MIME_TO_EXT[mime];
    if (!ext) {
      return NextResponse.json(
        { ok: false, error: "Unsupported file format." },
        { status: 400 }
      );
    }

    const rawBase = keyRaw || file.name.replace(/\.[^.]+$/, "");
    const safeBase =
      rawBase
        .replace(/^dami\//i, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || `upload-${Date.now()}`;

    const storageKey = `dami/${safeBase}.${ext}`;
    const { url: secureUrl } = await uploadBufferToS3({
      buffer,
      key: storageKey,
      contentType: mime,
    });

    const altText = altTextRaw || file.name.replace(/\.[^.]+$/, "").slice(0, 200);
    const sql = getSql();
    const rows = await sql`
      INSERT INTO media_assets (
        storage_key, secure_url, width, height, format, alt_text, folder
      )
      VALUES (
        ${storageKey},
        ${secureUrl},
        ${null},
        ${null},
        ${ext},
        ${altText},
        'dami'
      )
      ON CONFLICT (storage_key) DO UPDATE SET
        secure_url = EXCLUDED.secure_url,
        format = EXCLUDED.format,
        alt_text = EXCLUDED.alt_text
      RETURNING
        id,
        storage_key AS "storageKey",
        secure_url AS "secureUrl",
        width,
        height,
        format,
        alt_text AS "altText",
        folder,
        created_at::text AS "createdAt"
    `;

    return NextResponse.json(
      {
        ok: true,
        asset: rows[0],
        optimizedUrl: secureUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    return safeErrorResponse("Upload failed.", error, 500);
  }
}
