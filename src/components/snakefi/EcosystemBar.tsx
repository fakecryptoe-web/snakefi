import { formatSol } from "@/lib/money";

export function EcosystemBar({
  pooledSol,
  playersOnline,
  yourBanked,
}: {
  pooledSol: number;
  playersOnline: number;
  yourBanked: number;
}) {
  return (
    <div className="sf-glass grid grid-cols-3 gap-2 border-b px-4 py-2.5 text-center text-[10px] sm:px-6 sm:text-xs">
      <div className="border-r border-sf-border/60 pr-2">
        <p className="sf-eyebrow !text-[9px]">Arena pool</p>
        <p className="mt-0.5 font-bold text-sf-lavender tabular-nums">{formatSol(pooledSol)} SOL</p>
      </div>
      <div className="border-r border-sf-border/60 px-2">
        <p className="sf-eyebrow !text-[9px]">Coiling now</p>
        <p className="mt-0.5 font-bold text-sf-ice tabular-nums">{playersOnline}</p>
      </div>
      <div className="pl-2">
        <p className="sf-eyebrow !text-[9px]">Your bank</p>
        <p className="mt-0.5 font-bold text-sf-ice tabular-nums">{formatSol(yourBanked)} SOL</p>
      </div>
    </div>
  );
}