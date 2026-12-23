import { NextResponse } from "next/server";
import { getAuthenticatedCmsSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAuthenticatedCmsSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json(
    {
      authenticated: true,
      username: session.username,
      adminPath: session.adminPath,
    },
    { status: 200 }
  );
}
