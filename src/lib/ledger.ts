import type { SkinId } from "@/lib/skins";
import { roundSol } from "@/lib/money";
import type { GameEvent } from "@/game/types";

export type Receipt = {
  id: string;
  amount: number;
  at: string;
  mode: "preview" | "live";
  address: string;
};

export type Ledger = {
  playerId: string;
  name: string;
  address: string;
  skinId: SkinId;
  bestScore: number;
  pendingSol: number;
  claimedSol: number;
  kills: number;
  orbs: number;
  receipts: Receipt[];
};

const KEY = "chervi.ledger.v1";

export function freshLedger(): Ledger {
  return {
    playerId: makeId(),
    name: "Player_01",
    address: "",
    skinId: "classic",
    bestScore: 0,
    pendingSol: 0,
    claimedSol: 0,
    kills: 0,
    orbs: 0,
    receipts: [],
  };
}

export function loadLedger(): Ledger {
  if (typeof window === "undefined") return freshLedger();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return freshLedger();
    const parsed = JSON.parse(raw) as Partial<Ledger>;
    const base = freshLedger();
    return {
      ...base,
      ...parsed,
      playerId:
        typeof parsed.playerId === "string" && parsed.playerId.length >= 8
          ? parsed.playerId
          : base.playerId,
      pendingSol: roundSol(Number(parsed.pendingSol) || 0),
      claimedSol: roundSol(Number(parsed.claimedSol) || 0),
      kills: Number(parsed.kills) || 0,
      orbs: Number(parsed.orbs) || 0,
      receipts: Array.isArray(parsed.receipts) ? parsed.receipts.slice(0, 8) : [],
      name: typeof parsed.name === "string" ? parsed.name.slice(0, 16) : base.name,
      address: typeof parsed.address === "string" ? parsed.address : "",
      skinId:
        parsed.skinId === "classic" ||
        parsed.skinId === "frost" ||
        parsed.skinId === "coral" ||
        parsed.skinId === "obsidian"
          ? parsed.skinId
          : base.skinId,
      bestScore: Number(parsed.bestScore) || 0,
    };
  } catch {
    return freshLedger();
  }
}

export function saveLedger(ledger: Ledger) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(ledger));
}

export function applyEvents(ledger: Ledger, events: GameEvent[]): Ledger {
  let next = ledger;
  for (const event of events) {
    if (event.type !== "reward") continue;
    const kills = next.kills + (event.reason === "kill" ? 1 : 0);
    const orbs = next.orbs + (event.reason === "orb" ? 1 : 0);
    const score = Math.round(event.total * 10_000) + kills * 120 + orbs * 8;
    next = {
      ...next,
      pendingSol: roundSol(event.total),
      kills,
      orbs,
      bestScore: Math.max(next.bestScore, score),
    };
  }
  return next;
}

export function rememberClaim(
  ledger: Ledger,
  receipt: Receipt,
): Ledger {
  return {
    ...ledger,
    pendingSol: roundSol(Math.max(0, ledger.pendingSol - receipt.amount)),
    claimedSol: roundSol(ledger.claimedSol + receipt.amount),
    receipts: [receipt, ...ledger.receipts].slice(0, 8),
  };
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return `p${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}
