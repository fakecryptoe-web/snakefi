export function roundSol(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 1_000_000) / 1_000_000;
}

export function formatSol(n: number): string {
  return roundSol(n).toFixed(4).replace(".", ",");
}
