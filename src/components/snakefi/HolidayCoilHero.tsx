import Image from "next/image";
import { CoilIllustration } from "@/components/snakefi/CoilIllustration";
import { FIGMA } from "@/lib/figma-assets";
import type { SkinId } from "@/lib/skins";

const SKIN_IMG: Record<SkinId, string> = {
  classic: FIGMA.skins.classic,
  frost: FIGMA.skins.frost,
  coral: FIGMA.skins.coral,
  obsidian: FIGMA.skins.obsidian,
};

/** Figma 46:1127 — arena preview panel */
export function HolidayCoilHero({ skinId = "classic" }: { skinId?: SkinId }) {
  return (
    <div className="sf-figma-arena relative flex min-h-[min(52vh,700px)] flex-1 flex-col overflow-hidden bg-sf-arcade">
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2 border-b-2 border-sf-border px-4 py-3 sm:px-5">
          <div>
            <p className="sf-pixel-display text-base text-sf-frost sm:text-xl">WINTER ARENA</p>
            <p className="mt-1 text-xs text-sf-muted sm:text-sm">Free play / Classic mode</p>
          </div>
          <span className="sf-nav-tab pointer-events-none !px-2 !py-1 !text-[10px]" data-active="true">
            Live
          </span>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-4">
          <CoilIllustration className="mx-auto w-[min(88%,420px)]" variant="hero" />
        </div>

        <div className="flex items-end justify-between gap-2 border-t-2 border-sf-border bg-[#302d4a]/50 px-4 py-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sf-muted sm:text-xs">
              Choose your skin
            </p>
            <p className="text-xs text-sf-muted">Seasonal collection / 04</p>
          </div>
          <Image
            src={SKIN_IMG[skinId]}
            alt=""
            width={56}
            height={56}
            className="sf-pixel-art h-12 w-12 object-contain sm:h-14 sm:w-14"
          />
        </div>
      </div>
    </div>
  );
}