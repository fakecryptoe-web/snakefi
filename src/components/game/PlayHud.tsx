import type { HudSnapshot } from "@/game/types";
import { arenaScore } from "@/lib/leaderboard";
import { formatSol } from "@/lib/money";

export function PlayHudOverlay({
  hud,
  windLabel,
  muted,
  toast,
  onMute,
}: {
  hud: HudSnapshot;
  windLabel: string;
  muted: boolean;
  toast: string;
  onMute: () => void;
}) {
  const score = arenaScore(hud.purse, hud.kills);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 flex flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-sf-muted">Score</p>
            <p className="sf-hud-score mt-1">{String(score).padStart(6, "0")}</p>
            <p className="mt-1 text-xs text-sf-muted">{formatSol(hud.purse)} SOL banked</p>
          </div>
          <p className="sf-pixel-display text-xs text-sf-frost">FREE PLAY</p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3">
          <p className="key-hint max-w-[14rem] text-[11px] leading-4 text-sf-muted">
            Mouse to move / Hold click to boost
          </p>
          <ChargeBar windLabel={windLabel} hud={hud} muted={muted} onMute={onMute} />
        </div>
      </div>

      {toast ? (
        <div className="pointer-events-none absolute top-20 left-1/2 z-20 -translate-x-1/2 border-2 border-sf-frost bg-sf-voltage px-4 py-2 text-xs font-bold text-sf-midnight">
          {toast}
        </div>
      ) : null}

      {hud.dead ? (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-sf-midnight/60">
          <div className="sf-card max-w-sm px-6 py-5 text-center">
            <p className="sf-pixel-display text-sm text-sf-frost">Eliminated</p>
            <p className="mt-3 text-sm text-sf-muted">
              {hud.killer}. Respawn in {hud.respawn.toFixed(1)}s — SOL stays banked.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

function ChargeBar({
  windLabel,
  hud,
  muted,
  onMute,
}: {
  windLabel: string;
  hud: HudSnapshot;
  muted: boolean;
  onMute: () => void;
}) {
  return (
    <div className="pointer-events-auto min-w-[8rem] max-w-xs flex-1">
      <div className="mb-1 flex justify-between text-[10px] uppercase text-sf-muted">
        <span>Charge</span>
        <span>{windLabel}</span>
      </div>
      <div className="sf-pixel-meter">
        <div className="h-full" style={{ width: `${Math.round(hud.charge * 100)}%` }} />
      </div>
      <button type="button" onClick={onMute} className="sf-btn-ghost mt-2 !text-[10px]">
        {muted ? "Muted" : "Sound"}
      </button>
    </div>
  );
}