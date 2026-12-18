import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT
        NOW() AS server_time,
        current_database() AS database,
        version() AS pg_version
    `;
    const row = rows[0] ?? {};

    return NextResponse.json(
      {
        ok: true,
        service: "Dami Korean Kitchen & Sushi",
        database: row.database ?? "neondb",
        serverTime: row.server_time,
        cloudinaryConfigured: isCloudinaryConfigured(),
        cloudinaryCloudName:
          process.env.CLOUDINARY_CLOUD_NAME ||
          process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
          null,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Database health check failed",
        cloudinaryConfigured: isCloudinaryConfigured(),
      },
      { status: 500 }
    );
  }
}
