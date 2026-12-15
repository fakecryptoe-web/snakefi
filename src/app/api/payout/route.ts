import { validatePayout } from "@/lib/payout-contract";

export const runtime = "nodejs";

type Stored = { status: number; body: unknown };

const memory = new Map<string, Stored>();
const hits: number[] = [];
let spentSol = 0;
let spentReset = Date.now();

const HOUR_CAP = 25;

function allow(): boolean {
  const now = Date.now();
  while (hits.length && now - hits[0] > 60_000) hits.shift();
  if (hits.length >= 12) return false;
  hits.push(now);
  return true;
}

function remember(key: string, status: number, body: unknown) {
  memory.set(key, { status, body });
  if (memory.size > 300) {
    const oldest = memory.keys().next().value;
    if (oldest) memory.delete(oldest);
  }
}

export async function GET() {
  const live = Boolean(process.env.PAYOUT_API_URL && process.env.PAYOUT_API_KEY);
  return Response.json({
    mode: live ? "live" : "preview",
    note: live
      ? "Касса компании подключена. Вывод уходит на адрес через их API."
      : "API призов ещё не выдан. Вывод копится в этом браузере и не уходит в сеть.",
  });
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Не разобрали запрос." }, { status: 400 });
  }

  const parsed = validatePayout(json);
  if (!parsed.ok) {
    return Response.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  const cached = memory.get(parsed.value.idempotencyKey);
  if (cached) return Response.json(cached.body, { status: cached.status });

  if (!allow()) {
    return Response.json(
      { ok: false, error: "Касса занята. Подождите минуту и повторите." },
      { status: 429 },
    );
  }

  const url = process.env.PAYOUT_API_URL;
  const key = process.env.PAYOUT_API_KEY;
  if (!url || !key) {
    const body = {
      ok: true,
      mode: "preview" as const,
      receiptId: crypto.randomUUID(),
      amountSol: parsed.value.amountSol,
    };
    remember(parsed.value.idempotencyKey, 200, body);
    return Response.json(body);
  }

  const now = Date.now();
  if (now - spentReset > 3_600_000) {
    spentSol = 0;
    spentReset = now;
  }
  if (spentSol + parsed.value.amountSol > HOUR_CAP) {
    return Response.json(
      { ok: false, error: "Лимит кассы на этот час исчерпан. Сумма в яме на месте." },
      { status: 429 },
    );
  }

  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        playerId: parsed.value.playerId,
        walletAddress: parsed.value.address,
        amountSol: parsed.value.amountSol,
        idempotencyKey: parsed.value.idempotencyKey,
        source: "chervi",
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return Response.json(
        { ok: false, error: "Касса компании отклонила вывод. Сумма в яме на месте." },
        { status: 502 },
      );
    }

    let receiptId = crypto.randomUUID();
    try {
      const data = (await upstream.json()) as { id?: unknown; receiptId?: unknown };
      if (typeof data.receiptId === "string") receiptId = data.receiptId.slice(0, 80);
      else if (typeof data.id === "string") receiptId = data.id.slice(0, 80);
    } catch {
      // A 2xx without JSON still means the company accepted the payout.
    }

    spentSol += parsed.value.amountSol;
    const body = {
      ok: true,
      mode: "live" as const,
      receiptId,
      amountSol: parsed.value.amountSol,
    };
    remember(parsed.value.idempotencyKey, 200, body);
    return Response.json(body);
  } catch {
    return Response.json(
      { ok: false, error: "Касса компании не ответила. Сумма в яме на месте." },
      { status: 502 },
    );
  }
}
