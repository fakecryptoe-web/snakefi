import Link from "next/link";
import type { ArenaDefinition } from "@/lib/arenas";

/** Figma 73:108 — Desktop arena card (simplified; map preview uses CSS grid). */
export function ArenaCard({ arena }: { arena: ArenaDefinition }) {
  const disabled = arena.status === "coming-soon";

  const inner = (
    <article
      className="sf-arena-card group flex h-full min-h-[302px] flex-col border border-sf-border bg-sf-arcade p-0 transition-colors hover:border-sf-primary"
      data-figma-node={arena.figmaCard}
    >
      <div className="sf-arena-map-preview relative ml-auto mt-0.5 h-[118px] w-[calc(100%-126px)] max-w-[304px] border-b border-sf-border/60">
        <div className="sf-arena-grid absolute inset-0 opacity-40" aria-hidden />
        <span
          className="absolute left-3 top-3 sf-pixel-display text-[10px]"
          style={{ color: arena.accent }}
        >
          {arena.status === "live" ? "LIVE" : arena.status === "seasonal" ? "SEASON" : "SOON"}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5 pt-4">
        <h2 className="sf-pixel-display text-2xl leading-tight text-sf-snow">{arena.title}</h2>
        <p className="mt-2 flex-1 text-sm leading-snug text-sf-muted">{arena.tagline}</p>
        <p className="sf-eyebrow mt-4 !text-[10px] text-sf-frost">{arena.playersLabel}</p>
        <span className="sf-arena-enter mt-4 inline-block">{disabled ? "COMING SOON" : "ENTER >"}</span>
      </div>
    </article>
  );

  if (disabled) {
    return <div className="opacity-90">{inner}</div>;
  }

  return (
    <Link href={arena.href} className="block h-full">
      {inner}
    </Link>
  );
}