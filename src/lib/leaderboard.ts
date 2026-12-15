import type { Ledger } from "@/lib/ledger";

export type BoardRow = {
  rank: number;
  name: string;
  score: number;
  kind: "bot" | "you";
  tag?: string;
};

type BoardEntry = Omit<BoardRow, "rank">;

const BOTS: BoardEntry[] = [
  { name: "Frost", score: 4820, kind: "bot", tag: "BOT" },
  { name: "Viper", score: 3540, kind: "bot", tag: "BOT" },
  { name: "Coil", score: 2890, kind: "bot", tag: "BOT" },
  { name: "Nova", score: 2410, kind: "bot", tag: "BOT" },
  { name: "Glacier", score: 1980, kind: "bot", tag: "BOT" },
];

export function arenaScore(purseSol: number, sessionKills: number): number {
  return Math.round(purseSol * 10_000) + sessionKills * 120;
}

export function lifetimeScore(ledger: Ledger): number {
  return (
    Math.round(ledger.pendingSol * 10_000) +
    Math.round(ledger.claimedSol * 10_000) +
    ledger.kills * 120 +
    ledger.orbs * 8 +
    (ledger.bestScore ?? 0)
  );
}

export function buildLeaderboard(ledger: Ledger, livePurse = 0, liveKills = 0): BoardRow[] {
  const you = Math.max(lifetimeScore(ledger), arenaScore(livePurse, liveKills));
  const rows: BoardEntry[] = [
    ...BOTS,
    {
      name: ledger.name || "You",
      score: you,
      kind: "you",
      tag: ledger.address ? "WALLET" : "GUEST",
    },
  ];
  rows.sort((a, b) => b.score - a.score);
  return rows.map((row, index) => ({ ...row, rank: index + 1 })).slice(0, 8);
}