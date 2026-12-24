import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getMediaCdnBaseUrl, isAwsMediaConfigured } from "@/lib/aws-media";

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
        database: row.database ?? "postgres",
        databaseProvider: "aws-aurora-postgresql",
        serverTime: row.server_time,
        mediaProvider: "aws-s3-cloudfront",
        mediaConfigured: isAwsMediaConfigured(),
        mediaCdnUrl: getMediaCdnBaseUrl(),
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        databaseProvider: "aws-aurora-postgresql",
        mediaProvider: "aws-s3-cloudfront",
        error: error instanceof Error ? error.message : "Database health check failed",
        mediaConfigured: isAwsMediaConfigured(),
      },
      { status: 500 }
    );
  }
}
