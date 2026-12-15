"use client";

import Image from "next/image";
import { KILL_SOL } from "@/game/constants";
import { buildLeaderboard } from "@/lib/leaderboard";
import type { Ledger } from "@/lib/ledger";
import { formatSol } from "@/lib/money";
import { SKINS, skinById, type SkinId } from "@/lib/skins";
import { HolidayCoilHero } from "@/components/snakefi/HolidayCoilHero";
import { PixelButton } from "@/components/snakefi/PixelButton";
import { GlobalNav } from "@/components/shell/GlobalNav";
import type { LobbyTab } from "@/components/snakefi/SnakeFiNav";

type CashMode = "preview" | "live" | "unknown";

export function Lobby({
  ledger,
  mode,
  modeNote,
  tab,
  livePurse,
  liveKills,
  onName,
  onStart,
  onCash,
  onSelectSkin,
  walletLabel,
  onTab,
  onPlayNow,
}: {
  ledger: Ledger;
  mode: CashMode;
  modeNote: string;
  tab: LobbyTab;
  livePurse: number;
  liveKills: number;
  onName: (name: string) => void;
  onStart: () => void;
  onCash: () => void;
  onSelectSkin: (skinId: SkinId) => void;
  walletLabel: string;
  onTab: (tab: LobbyTab) => void;
  onPlayNow: () => void;
}) {
  const skin = skinById(ledger.skinId);
  const board = buildLeaderboard(ledger, livePurse, liveKills);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col overflow-hidden bg-sf-midnight">
      <div className="pointer-events-auto shrink-0">
        <GlobalNav walletLabel={walletLabel} onWallet={onCash} onPlayNow={onPlayNow} />
        <div className="flex flex-wrap gap-2 border-b border-sf-border px-5 py-3 sm:px-10">
          {(
            [
              ["play", "PLAY"],
              ["skins", "SKINS"],
              ["leaderboard", "RANKS"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={tab === id ? "sf-v32-nav-tab sf-v32-nav-tab--active" : "sf-v32-nav-tab"}
              onClick={() => onTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pointer-events-auto flex min-h-0 flex-1 px-5 pb-6 pt-4 sm:px-10 sm:pb-8">
        {tab === "play" ? (
          <div className="sf-frame mx-auto flex min-h-0 w-full max-w-[90rem] flex-1 flex-col overflow-hidden lg:flex-row">
            <div className="flex min-w-0 flex-1 flex-col lg:max-w-[65%] lg:border-r-2 lg:border-sf-border">
              <HolidayCoilHero skinId={ledger.skinId} />
            </div>
            <div className="min-w-0 flex-1 overflow-y-auto lg:max-w-[35%]">
              <PlayPanel
                ledger={ledger}
                skin={skin}
                mode={mode}
                modeNote={modeNote}
                onName={onName}
                onStart={onStart}
                onCash={onCash}
              />
            </div>
          </div>
        ) : (
          <div className="sf-frame mx-auto min-h-0 w-full max-w-5xl flex-1 overflow-y-auto">
            {tab === "skins" && <SkinsPanel selected={ledger.skinId} onSelect={onSelectSkin} />}
            {tab === "leaderboard" && (
              <LeaderboardPanel rows={board} yourName={ledger.name} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PlayPanel({
  ledger,
  skin,
  mode,
  modeNote,
  onName,
  onStart,
  onCash,
}: {
  ledger: Ledger;
  skin: ReturnType<typeof skinById>;
  mode: CashMode;
  modeNote: string;
  onName: (name: string) => void;
  onStart: () => void;
  onCash: () => void;
}) {
  return (
    <div className="p-6 sm:p-8">
      <h1 className="sf-pixel-display text-[2.2rem] leading-tight text-sf-snow">ENTER ARENA</h1>

      <label className="mt-10 block">
        <span className="sf-eyebrow">Player name</span>
        <input
          value={ledger.name}
          onChange={(event) => onName(event.target.value)}
          maxLength={16}
          placeholder="Player_01"
          className="sf-input mt-2 w-full max-w-[26rem] border-2"
        />
      </label>

      <div className="mt-8">
        <span className="sf-eyebrow">Selected skin</span>
        <div className="sf-card mt-2 flex max-w-[26rem] items-center gap-4 border-2 p-4">
          <Image
            src={skin.figmaSprite}
            alt=""
            width={80}
            height={80}
            className="sf-pixel-art h-[4.5rem] w-[4.5rem] shrink-0 object-contain"
          />
          <div>
            <p className="sf-pixel-display text-2xl text-sf-snow">{skin.name.toUpperCase()}</p>
            <p className="text-sm text-sf-muted">{skin.tag}</p>
          </div>
        </div>
      </div>

      <div className="mt-10 flex max-w-[26rem] flex-col gap-3">
        <PixelButton onClick={onStart} className="w-full">
          Play free &gt;
        </PixelButton>
        <button type="button" className="sf-btn-secondary w-full" onClick={onCash}>
          Cash out · {formatSol(ledger.pendingSol)} SOL
        </button>
      </div>

      <p className="mt-8 max-w-[26rem] text-base text-sf-muted">
        Virtual score only. No entry fee. Kills bank {formatSol(KILL_SOL)} SOL until cash out.
      </p>
      {modeNote ? (
        <p className="mt-2 max-w-[26rem] text-xs text-sf-muted">
          {mode === "live" ? "Live payout" : "Preview payout"} · {modeNote}
        </p>
      ) : null}
      <div className="mt-6 h-0.5 max-w-[26rem] bg-sf-border" />
      <p className="mt-4 text-sm text-sf-muted">Use mouse or touch to move.</p>
    </div>
  );
}

function SkinsPanel({
  selected,
  onSelect,
}: {
  selected: SkinId;
  onSelect: (id: SkinId) => void;
}) {
  return (
    <div className="p-6 sm:p-8">
      <h2 className="sf-pixel-display text-3xl text-sf-frost">SELECT YOUR SKIN</h2>
      <p className="mt-2 text-sm text-sf-muted">Winter collection — tap a card to equip.</p>
      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SKINS.map((skin, index) => {
          const active = skin.id === selected;
          return (
            <li key={skin.id}>
              <button
                type="button"
                onClick={() => onSelect(skin.id)}
                className={
                  active
                    ? "sf-card relative h-[220px] w-full overflow-hidden border-sf-frost text-left"
                    : "sf-card sf-card-interactive relative h-[220px] w-full overflow-hidden text-left"
                }
              >
                <span className="sf-pixel-display absolute left-3 top-2 text-lg text-sf-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Image
                  src={skin.figmaSprite}
                  alt=""
                  width={120}
                  height={120}
                  className="sf-pixel-art absolute left-1/2 top-[40%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 object-contain"
                />
                <div className="absolute bottom-3 left-3">
                  <p className="sf-pixel-display text-2xl text-sf-snow">{skin.name}</p>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-sf-lavender">
                    {skin.label}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LeaderboardPanel({
  rows,
  yourName,
}: {
  rows: ReturnType<typeof buildLeaderboard>;
  yourName: string;
}) {
  return (
    <div className="p-6 sm:p-8">
      <h2 className="sf-pixel-display text-3xl text-sf-frost">TOP RANKS</h2>
      <ol className="sf-card mt-8 divide-y divide-sf-border overflow-hidden border-2">
        {rows.map((row) => {
          const you = row.kind === "you" || row.name === yourName;
          return (
            <li
              key={`${row.rank}-${row.name}`}
              className={
                you
                  ? "sf-leader-you flex items-center justify-between gap-3 px-4 py-3"
                  : "flex items-center justify-between gap-3 px-4 py-3"
              }
            >
              <div className="flex items-center gap-3">
                <span className="w-8 tabular-nums text-sf-lavender">
                  {String(row.rank).padStart(2, "0")}
                </span>
                <p className={you ? "font-semibold text-sf-frost" : "text-sf-snow"}>{row.name}</p>
              </div>
              <span className="tabular-nums text-sf-snow">
                {row.score.toLocaleString("en-US")}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}