import { NextRequest, NextResponse } from "next/server";

export async function parseJsonBody(
  req: NextRequest
): Promise<
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse }
> {
  try {
    const data: unknown = await req.json();
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, error: "Request body must be a JSON object." },
          { status: 400 }
        ),
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Invalid JSON payload." },
        { status: 400 }
      ),
    };
  }
}

export async function parseFormData(
  req: NextRequest
): Promise<
  | { ok: true; data: FormData }
  | { ok: false; response: NextResponse }
> {
  try {
    const data = await req.formData();
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Invalid multipart form data payload." },
        { status: 400 }
      ),
    };
  }
}
