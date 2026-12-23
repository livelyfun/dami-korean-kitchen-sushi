import { NextRequest, NextResponse } from "next/server";
import { cloudinary, isCloudinaryConfigured, buildCloudinaryUrl } from "@/lib/cloudinary";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";
import { parseFormData } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Cloudinary credentials are not configured in .env." },
      { status: 500 }
    );
  }

  const parsedForm = await parseFormData(req);
  if (!parsedForm.ok) return parsedForm.response;

  try {
    const formData = parsedForm.data;
    const file = formData.get("file");
    const altTextRaw = String(formData.get("altText") || "").trim();
    const publicIdRaw = String(formData.get("publicId") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "Please attach an image or video file." }, { status: 400 });
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const resourceType = file.type.startsWith("video/") ? "video" : "image";
    const safeBase = (publicIdRaw || file.name.replace(/\.[^.]+$/, ""))
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);

    const uploadResult = await new Promise<{
      public_id: string;
      secure_url: string;
      width?: number;
      height?: number;
      format?: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "dami",
          public_id: safeBase || undefined,
          overwrite: true,
          resource_type: resourceType,
        },
        (err, result) => {
          if (err || !result) reject(err || new Error("Cloudinary upload failed."));
          else resolve(result);
        }
      );
      stream.end(buffer);
    });

    const altText = altTextRaw || file.name.replace(/\.[^.]+$/, "");
    const sql = getSql();
    const rows = await sql`
      INSERT INTO media_assets (
        cloudinary_public_id, secure_url, width, height, format, alt_text, folder
      )
      VALUES (
        ${uploadResult.public_id},
        ${uploadResult.secure_url},
        ${uploadResult.width ?? null},
        ${uploadResult.height ?? null},
        ${uploadResult.format ?? null},
        ${altText},
        'dami'
      )
      ON CONFLICT (cloudinary_public_id) DO UPDATE SET
        secure_url = EXCLUDED.secure_url,
        width = EXCLUDED.width,
        height = EXCLUDED.height,
        format = EXCLUDED.format,
        alt_text = EXCLUDED.alt_text
      RETURNING
        id,
        cloudinary_public_id AS "cloudinaryPublicId",
        secure_url AS "secureUrl",
        width,
        height,
        format,
        alt_text AS "altText",
        folder,
        created_at::text AS "createdAt"
    `;

    const optimizedUrl =
      resourceType === "image"
        ? buildCloudinaryUrl(uploadResult.public_id)
        : uploadResult.secure_url;

    return NextResponse.json(
      {
        ok: true,
        asset: rows[0],
        optimizedUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Upload failed." },
      { status: 500 }
    );
  }
}
