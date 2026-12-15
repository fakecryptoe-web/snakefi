export const BOT_COOKIE_NAME = "snakefi_cf_ok";
export const BOT_COOKIE_TTL_SEC = 60 * 60 * 12;

export function turnstileConfigured(): boolean {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const site =
    process.env.TURNSTILE_SITE_KEY ?? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  return Boolean(secret && site);
}

export function turnstileSiteKey(): string {
  return (
    process.env.TURNSTILE_SITE_KEY ??
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ??
    ""
  );
}

async function hmacSign(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  const bytes = new Uint8Array(sig);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function createBotCookie(secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + BOT_COOKIE_TTL_SEC;
  const payload = String(exp);
  const sig = await hmacSign(secret, payload);
  return `${payload}.${sig}`;
}

export async function verifyBotCookie(
  secret: string,
  cookie: string | undefined,
): Promise<boolean> {
  if (!cookie) return false;
  const dot = cookie.lastIndexOf(".");
  if (dot < 1) return false;
  const payload = cookie.slice(0, dot);
  const sig = cookie.slice(dot + 1);
  const exp = Number(payload);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacSign(secret, payload);
  if (sig.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

export async function verifyTurnstileToken(
  secret: string,
  token: string,
  remoteIp?: string,
): Promise<boolean> {
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export function isBotGateBypassPath(pathname: string): boolean {
  if (pathname === "/verify") return true;
  if (pathname === "/api/turnstile") return true;
  if (pathname === "/api/config" || pathname === "/api/is-banned" || pathname === "/api/visit") {
    return true;
  }
  if (pathname.startsWith("/_next")) return true;
  if (pathname.startsWith("/brand/")) return true;
  if (pathname.startsWith("/agent-modal/")) return true;
  if (/\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff2?)$/i.test(pathname)) return true;
  return false;
}

export function safeRedirectPath(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  if (raw.startsWith("/verify")) return "/";
  return raw;
}