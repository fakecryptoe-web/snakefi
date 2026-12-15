import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  BOT_COOKIE_NAME,
  BOT_COOKIE_TTL_SEC,
  createBotCookie,
  turnstileConfigured,
  verifyTurnstileToken,
} from "@/lib/bot-gate";

export async function POST(request: NextRequest) {
  if (!turnstileConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  let token = "";
  try {
    const body = (await request.json()) as { token?: string };
    token = typeof body.token === "string" ? body.token : "";
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  if (!token) {
    return NextResponse.json({ error: "missing_token" }, { status: 400 });
  }

  const secret = process.env.TURNSTILE_SECRET_KEY!;
  const remoteIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    undefined;

  const ok = await verifyTurnstileToken(secret, token, remoteIp);
  if (!ok) {
    return NextResponse.json({ error: "verification_failed" }, { status: 403 });
  }

  const cookie = await createBotCookie(secret);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(BOT_COOKIE_NAME, cookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: BOT_COOKIE_TTL_SEC,
    path: "/",
  });
  return res;
}