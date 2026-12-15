import { roundSol } from "@/lib/money";

export const PAYOUT_MIN = 0.0001;
export const PAYOUT_MAX = 2;

export type PayoutRequest = {
  playerId: string;
  address: string;
  amountSol: number;
  idempotencyKey: string;
};

const ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const ID = /^[A-Za-z0-9_-]{8,80}$/;

export function validatePayout(
  body: unknown,
): { ok: true; value: PayoutRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Пустой запрос." };
  }
  const raw = body as Record<string, unknown>;
  const playerId = typeof raw.playerId === "string" ? raw.playerId.trim() : "";
  const address = typeof raw.address === "string" ? raw.address.trim() : "";
  const idempotencyKey =
    typeof raw.idempotencyKey === "string" ? raw.idempotencyKey.trim() : "";
  const amountSol =
    typeof raw.amountSol === "number" ? roundSol(raw.amountSol) : Number.NaN;

  if (!ID.test(playerId)) {
    return { ok: false, error: "Неизвестный игрок." };
  }
  if (!ADDRESS.test(address)) {
    return { ok: false, error: "Это не похоже на адрес Solana." };
  }
  if (!ID.test(idempotencyKey)) {
    return { ok: false, error: "Повторите вывод ещё раз." };
  }
  if (!Number.isFinite(amountSol) || amountSol < PAYOUT_MIN) {
    return { ok: false, error: "Нечего забирать." };
  }
  if (amountSol > PAYOUT_MAX) {
    return {
      ok: false,
      error: `За один вывод не больше ${PAYOUT_MAX.toFixed(4)} SOL.`,
    };
  }
  return {
    ok: true,
    value: { playerId, address, amountSol, idempotencyKey },
  };
}
