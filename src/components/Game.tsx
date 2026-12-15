"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import type { GameArena } from "@/game/arena-like";
import { isSlitherArena } from "@/game/arena-like";
import { VIEW_H, VIEW_W } from "@/game/constants";
import type { GamePhase } from "@/game/scenes";
import { isMuted, setMuted } from "@/game/sfx";
import type { HudSnapshot } from "@/game/types";
import { useArenaLoop } from "@/hooks/useArenaLoop";
import { loadLedger, saveLedger, type Ledger } from "@/lib/ledger";
import { AgentWithdrawModal } from "@/components/AgentWithdrawModal";
import { GameHudSidebar } from "@/components/game/GameHudSidebar";
import { PlayHudOverlay } from "@/components/game/PlayHud";
import { SnakeFiNav } from "@/components/snakefi/SnakeFiNav";
import { TouchControls } from "@/components/game/TouchControls";
import { Lobby } from "@/components/snakefi/Lobby";
import type { LobbyTab } from "@/components/snakefi/SnakeFiNav";
import { skinById, type SkinId } from "@/lib/skins";

type Phase = GamePhase;
type CashMode = "preview" | "live" | "unknown";

const EMPTY_HUD: HudSnapshot = {
  hp: 100,
  maxHp: 100,
  purse: 0,
  kills: 0,
  charge: 0,
  charging: false,
  wind: 0,
  aliveBots: 3,
  dead: false,
  killer: "",
  respawn: 0,
};

export default function Game() {
  const [ledger, setLedger] = useState<Ledger>(() => loadLedger());
  const [phase, setPhase] = useState<Phase>("menu");
  const [hud, setHud] = useState<HudSnapshot>(EMPTY_HUD);
  const [toast, setToast] = useState("");
  const [mode, setMode] = useState<CashMode>("unknown");
  const [modeNote, setModeNote] = useState("Спрашиваем кассу…");
  const [muted, setMutedState] = useState(false);
  const [lobbyTab, setLobbyTab] = useState<LobbyTab>("play");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arenaRef = useRef<GameArena | null>(null);
  const phaseRef = useRef<Phase>("menu");
  const ledgerRef = useRef<Ledger>(ledger);
  const backRef = useRef<Phase>("menu");
  ledgerRef.current = ledger;
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const handleEscape = useCallback(() => {
    if (phaseRef.current === "cashout") setPhase(backRef.current);
    else if (phaseRef.current === "play") {
      backRef.current = "play";
      setPhase("cashout");
    }
  }, []);

  useArenaLoop(
    canvasRef,
    { arenaRef, phaseRef, ledgerRef },
    {
      onHud: setHud,
      onLedger: setLedger,
      onToast: setToast,
      onEscape: handleEscape,
      onToggleMute: () => setMutedState((value) => !value),
    },
  );

  useEffect(() => {
    let ignore = false;
    fetch("/api/payout")
      .then((response) => response.json())
      .then((data: { mode?: string; note?: string }) => {
        if (ignore) return;
        setMode(data.mode === "live" ? "live" : "preview");
        setModeNote(data.note || "");
      })
      .catch(() => {
        if (ignore) return;
        setMode("preview");
        setModeNote("Касса не ответила. Вывод останется в этом браузере.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function commit(next: Ledger) {
    ledgerRef.current = next;
    saveLedger(next);
    setLedger(next);
  }

  function openCash(back: Phase) {
    backRef.current = back;
    setPhase("cashout");
  }

  function closeCash() {
    setPhase(backRef.current);
  }

  function toggleMute() {
    const next = !isMuted();
    setMuted(next);
    setMutedState(next);
  }

  function selectSkin(skinId: SkinId) {
    const skin = skinById(skinId);
    arenaRef.current?.applySkin(skin.color, skin.belly);
    commit({ ...ledgerRef.current, skinId });
  }

  function walletLabel() {
    const address = ledger.address.trim();
    if (!address) return "Connect wallet";
    return `${address.slice(0, 4)}…${address.slice(-4)}`;
  }

  function start() {
    const arena = arenaRef.current;
    if (!arena || !ledger) return;
    arena.setName(ledger.name);
    const skin = skinById(ledger.skinId);
    arena.applySkin(skin.color, skin.belly);
    arena.input.left = false;
    arena.input.right = false;
    arena.input.charging = false;
    arena.input.jump = false;
    arena.input.shoot = null;
    if (isSlitherArena(arena)) {
      arena.ensurePlayer(ledger.name, ledger.skinId, skin.color, skin.belly);
    }
    setPhase("play");
  }

  function onPointer(event: PointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === "touch" || phaseRef.current !== "play") return;
    const canvas = canvasRef.current;
    const arena = arenaRef.current;
    if (!canvas || !arena) return;
    const rect = canvas.getBoundingClientRect();
    arena.pointer.x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    arena.pointer.y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
    arena.pointer.inside = true;
  }

  const purse = hud.purse;
  const windLabel =
    hud.wind > 12 ? "ветер вправо" : hud.wind < -12 ? "ветер влево" : "штиль";

  function exitToLobby() {
    setPhase("menu");
  }

  function handlePlayNow() {
    start();
  }

  return (
    <div className="sf-shell relative flex h-dvh w-full flex-col overflow-hidden text-sf-ice">
      {phase === "play" ? (
        <div className="pointer-events-auto shrink-0">
          <SnakeFiNav
            variant="hud"
            tab={lobbyTab}
            onTab={setLobbyTab}
            onWallet={() => openCash("play")}
            walletLabel={walletLabel()}
            onExit={exitToLobby}
          />
        </div>
      ) : null}

      <div
        className={
          phase === "play"
            ? "relative flex min-h-0 flex-1"
            : "relative min-h-0 flex-1"
        }
      >
        <div
          className={
            phase === "play" ? "relative min-h-0 min-w-0 flex-1" : "absolute inset-0"
          }
        >
        <canvas
          ref={canvasRef}
          className={
            phase === "menu"
              ? "sf-game-canvas pointer-events-none h-full w-full opacity-0"
              : "sf-game-canvas h-full w-full touch-none"
          }
          role="application"
          aria-label="Арена червей"
          onPointerDown={(event) => {
            onPointer(event);
            if (event.pointerType !== "touch" && phase === "play") {
              const arena = arenaRef.current;
              if (arena) arena.input.charging = true;
            }
          }}
          onPointerMove={onPointer}
          onPointerUp={(event) => {
            if (event.pointerType === "touch" || phaseRef.current !== "play") return;
            const arena = arenaRef.current;
            if (!arena) return;
            arena.input.shoot = "charged";
            arena.input.charging = false;
            arena.input.jump = false;
          }}
          onPointerLeave={() => {
            const arena = arenaRef.current;
            if (!arena) return;
            arena.pointer.inside = false;
            if (arena.input.charging) {
              arena.input.shoot = "charged";
              arena.input.charging = false;
              arena.input.jump = false;
            }
          }}
          onContextMenu={(event) => event.preventDefault()}
        />

        {phase === "play" ? (
          <div className="pointer-events-none absolute inset-0">
            <PlayHudOverlay
              hud={hud}
              windLabel={windLabel}
              muted={muted}
              toast={toast}
              onMute={toggleMute}
            />
            <TouchControls arenaRef={arenaRef} />
          </div>
        ) : null}
        </div>

        {phase === "play" ? <GameHudSidebar hud={hud} ledger={ledger} /> : null}

      <div className="pointer-events-none absolute inset-0">

        {phase === "menu" && ledger ? (
          <Lobby
            ledger={ledger}
            mode={mode}
            modeNote={modeNote}
            tab={lobbyTab}
            livePurse={purse}
            liveKills={hud.kills}
            walletLabel={walletLabel()}
            onTab={setLobbyTab}
            onPlayNow={handlePlayNow}
            onName={(name) => {
              const next = { ...ledger, name: name.slice(0, 16) };
              arenaRef.current?.setName(next.name);
              commit(next);
            }}
            onStart={start}
            onCash={() => openCash("menu")}
            onSelectSkin={selectSkin}
          />
        ) : null}

        {phase === "cashout" && (
          <div className="pointer-events-auto">
            <AgentWithdrawModal open onClose={closeCash} />
          </div>
        )}

      </div>
      </div>
    </div>
  );
}
