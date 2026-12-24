import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireCmsMutation } from "@/lib/auth";
import { parseJsonBody } from "@/lib/http";
import { translateText } from "@/lib/translate";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
  safeErrorResponse,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const translateSchema = z.object({
  text: z.string().trim().min(1, "Text to translate is required.").max(1000),
  from: z.enum(["en", "ko", "auto"]).default("auto"),
  to: z.enum(["en", "ko"]).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const ip = getClientIp(req);
  const rl = checkRateLimit("cms-translate", ip, 60, 5 * 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSec,
      "Translation limit reached. Please wait a moment and try again."
    );
  }

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = translateSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid translation request.",
        },
        { status: 400 }
      );
    }

    const result = await translateText(parsed.data.text, {
      from: parsed.data.from,
      to: parsed.data.to,
    });

    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (error) {
    return safeErrorResponse("Translation failed.", error, 500);
  }
}
