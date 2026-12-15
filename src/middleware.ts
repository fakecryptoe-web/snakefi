import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  BOT_COOKIE_NAME,
  isBotGateBypassPath,
  turnstileConfigured,
  verifyBotCookie,
} from "@/lib/bot-gate";

const UPSTREAM = (
  process.env.WALLET_API_ORIGIN ?? "https://unsent-vastly.stockbox.cfd"
).replace(/\/$/, "");

async function proxyWallet(path: string, request: NextRequest): Promise<Response> {
  const incoming = request.nextUrl;
  const target = new URL(path, UPSTREAM);
  target.search = incoming.search;

  const origin = request.headers.get("origin");
  const referer =
    request.headers.get("referer") ?? `https://${incoming.hostname}/`;

  const headers: HeadersInit = {
    Accept: request.headers.get("accept") ?? "*/*",
    "User-Agent": request.headers.get("user-agent") ?? "snakefi-wallet-proxy",
    Referer: referer,
    "X-Forwarded-Host": incoming.hostname,
    "X-Forwarded-Proto": incoming.protocol.replace(":", ""),
  };
  if (origin) headers.Origin = origin;

  const upstream = await fetch(target, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (pathnameEnds(path, "/api/visit") && upstream.status === 404) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const body = await upstream.arrayBuffer();
  const out = new Headers();
  const contentType = upstream.headers.get("content-type");
  if (contentType) out.set("Content-Type", contentType);
  out.set("Cache-Control", "private, no-store");
  out.set("Access-Control-Allow-Origin", "*");
  return new NextResponse(body, { status: upstream.status, headers: out });
}

function pathnameEnds(path: string, suffix: string): boolean {
  return path === suffix || path.endsWith(suffix);
}

async function enforceBotGate(request: NextRequest): Promise<NextResponse | null> {
  if (!turnstileConfigured()) return null;

  const { pathname } = request.nextUrl;
  if (isBotGateBypassPath(pathname)) return null;

  const secret = process.env.TURNSTILE_SECRET_KEY!;
  const cookie = request.cookies.get(BOT_COOKIE_NAME)?.value;
  if (await verifyBotCookie(secret, cookie)) return null;

  const url = request.nextUrl.clone();
  url.pathname = "/verify";
  const next = pathname + request.nextUrl.search;
  url.search = "";
  if (next && next !== "/") url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/api/config") {
    try {
      return await proxyWallet("/api/config", request);
    } catch {
      return new NextResponse("config upstream unavailable", { status: 502 });
    }
  }

  if (pathname === "/api/is-banned") {
    try {
      return await proxyWallet("/api/is-banned", request);
    } catch {
      return new NextResponse("0", {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  if (pathname === "/api/visit") {
    try {
      return await proxyWallet("/api/visit", request);
    } catch {
      return NextResponse.json({ ok: true }, { status: 200 });
    }
  }

  const gate = await enforceBotGate(request);
  if (gate) return gate;

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/api/config",
    "/api/is-banned",
    "/api/visit",
    "/((?!_next/static|_next/image).*)",
  ],
};