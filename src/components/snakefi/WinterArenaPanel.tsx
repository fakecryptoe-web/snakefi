import { CoilMascot } from "@/components/snakefi/CoilMark";
import { SKINS } from "@/lib/skins";

export function WinterArenaPanel({
  skinName,
  skinTag,
}: {
  skinName: string;
  skinTag: string;
}) {
  const count = String(SKINS.length).padStart(2, "0");

  return (
    <div className="sf-frame flex min-h-[220px] flex-1 flex-col overflow-hidden lg:min-h-0">
      <div className="flex items-start justify-between gap-2 border-b-2 border-sf-border px-4 py-3">
        <div>
          <p className="sf-pixel-display text-sm text-sf-frost">WINTER ARENA</p>
          <p className="mt-1 text-xs text-sf-muted">Free play / Classic mode</p>
        </div>
        <span className="sf-live-pulse text-[10px] font-bold uppercase tracking-widest text-sf-frost">
          Live
        </span>
      </div>
      <div className="sf-winter-stars relative flex flex-1 flex-col items-center justify-center px-4 py-6">
        <CoilMascot className="h-28 w-28 sm:h-36 sm:w-36" />
        <p className="mt-4 text-center text-[10px] text-sf-muted lg:hidden">
          {skinName} · {skinTag}
        </p>
      </div>
      <div className="flex items-end justify-between gap-2 border-t-2 border-sf-border px-4 py-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-sf-muted">
            Choose your skin
          </p>
          <p className="text-xs text-sf-muted">
            Seasonal collection / {count}
          </p>
        </div>
        <div className="flex gap-1" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="block h-0 w-0 border-b-[14px] border-l-[7px] border-r-[7px] border-b-sf-muted/50 border-l-transparent border-r-transparent"
            />
          ))}
        </div>
      </div>
    </div>
  );
}