import { ArenaCard } from "@/components/arenas/ArenaCard";
import { ARENAS } from "@/lib/arenas";

export default function ArenasPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-12 pt-8 sm:px-10" data-figma-node="73:83">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sf-border pb-6">
        <div>
          <h1 className="sf-pixel-display text-[clamp(2rem,4vw,3.6rem)] text-sf-snow">CHOOSE YOUR ARENA</h1>
          <p className="mt-2 text-lg text-sf-muted">Six game modes. One SnakeFi ecosystem.</p>
        </div>
        <div className="text-right">
          <p className="sf-pixel-display text-lg text-sf-lavender sm:text-2xl">SEASON 01 / WINTER GENESIS</p>
          <p className="mt-1 text-sm text-sf-muted">SOLANA • SOL rewards planned</p>
        </div>
      </div>

      <ul className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {ARENAS.map((arena) => (
          <li key={arena.id}>
            <ArenaCard arena={arena} />
          </li>
        ))}
      </ul>

      <p className="mt-10 text-sm text-sf-muted">
        Free play · Virtual points only · SOL rewards planned for a future release.
      </p>
      <p className="sf-footer-links sf-pixel-display mt-3">SNAKEFI.XYZ / SOLANA</p>
    </div>
  );
}