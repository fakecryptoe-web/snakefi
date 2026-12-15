import type { HudSnapshot } from "@/game/types";
import { arenaScore, buildLeaderboard } from "@/lib/leaderboard";
import type { Ledger } from "@/lib/ledger";

export function GameHudSidebar({
  hud,
  ledger,
}: {
  hud: HudSnapshot;
  ledger: Ledger;
}) {
  const rows = buildLeaderboard(ledger, hud.purse, hud.kills).slice(0, 5);
  const youRank = rows.find((r) => r.kind === "you")?.rank ?? 4;

  return (
    <aside className="hidden w-[min(100%,17.5rem)] shrink-0 flex-col gap-0 border-l-2 border-sf-border bg-sf-arcade lg:flex">
      <section className="border-b-2 border-sf-border p-4">
        <h2 className="sf-pixel-display text-sm text-sf-frost">TOP 05</h2>
        <table className="mt-3 w-full text-left text-xs">
          <thead className="text-sf-muted">
            <tr>
              <th className="pb-2 font-medium">Rank</th>
              <th className="pb-2 font-medium">Player</th>
              <th className="pb-2 text-right font-medium">Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.rank}
                className={row.kind === "you" ? "sf-leader-you" : ""}
              >
                <td className="py-1.5 tabular-nums text-sf-lavender">
                  {String(row.rank).padStart(2, "0")}
                </td>
                <td className="py-1.5 text-sf-snow">{row.name}</td>
                <td className="py-1.5 text-right tabular-nums text-sf-snow">
                  {row.score.toLocaleString("en-US")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="border-b-2 border-sf-border p-4">
        <h2 className="sf-pixel-display text-sm text-sf-frost">MINIMAP</h2>
        <div className="sf-winter-stars mt-3 aspect-square w-full max-w-[140px] border-2 border-sf-border">
          <div className="relative h-full w-full">
            <span className="absolute left-[30%] top-[40%] h-1.5 w-1.5 bg-sf-voltage" />
            <span className="absolute right-[28%] top-[55%] h-1.5 w-1.5 bg-sf-frost" />
            <span className="absolute left-[55%] top-[25%] h-1.5 w-1.5 bg-sf-holly" />
          </div>
        </div>
      </section>
      <section className="p-4">
        <h2 className="sf-pixel-display text-lg text-sf-frost">
          RANK #{String(youRank).padStart(2, "0")}
        </h2>
        <p className="mt-2 text-xs text-sf-muted">
          Arena score {arenaScore(hud.purse, hud.kills).toLocaleString("en-US")}
        </p>
        <p className="text-xs text-sf-muted">Banked SOL · demo match</p>
      </section>
    </aside>
  );
}