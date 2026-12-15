"use client";

import { useEffect, useRef } from "react";
import { VIEW_H, VIEW_W } from "@/game/constants";
import type { GamePhase } from "@/game/scenes";
import type { HudSnapshot } from "@/game/types";
import { applyEvents, saveLedger, type Ledger } from "@/lib/ledger";
import { formatSol } from "@/lib/money";
import { skinById } from "@/lib/skins";
import type { GameArena } from "@/game/arena-like";
import { SlitherArena } from "@/game/slither/SlitherArena";
import { isSlitherArena } from "@/game/arena-like";
import { attachSlitherInput } from "@/game/runtime/attachSlitherInput";
import { drawArena } from "@/game/draw";
import { preloadSnakeAtlases } from "@/game/slither/sprite-atlas";

type LoopRefs = {
  arenaRef: React.MutableRefObject<GameArena | null>;
  phaseRef: React.MutableRefObject<GamePhase>;
  ledgerRef: React.MutableRefObject<Ledger>;
};

type LoopCallbacks = {
  onHud: (snapshot: HudSnapshot) => void;
  onLedger: (ledger: Ledger) => void;
  onToast: (message: string) => void;
  onEscape: () => void;
  onToggleMute: () => void;
};

export function useArenaLoop(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  refs: LoopRefs,
  callbacks: LoopCallbacks,
) {
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  useEffect(() => {
    let cancelled = false;
    let detachInput = () => {};
    let cancelRaf = () => {};

    const boot = async () => {
    await preloadSnakeAtlases();
    if (cancelled) return;

    const ledger = refs.ledgerRef.current;
    const arena: GameArena = new SlitherArena(ledger.pendingSol);
    arena.setName(ledger.name);
    const bootSkin = skinById(ledger.skinId);
    arena.applySkin(bootSkin.color, bootSkin.belly);
  if (isSlitherArena(arena)) {
      arena.ensurePlayer(ledger.name, ledger.skinId, bootSkin.color, bootSkin.belly);
    }
    refs.arenaRef.current = arena;
    if (cancelled) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    ctx.imageSmoothingEnabled = false;
    canvas.style.imageRendering = "pixelated";

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(VIEW_W * dpr);
    canvas.height = Math.round(VIEW_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let last = performance.now();
    let hudAt = 0;
    let raf = 0;

    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (refs.phaseRef.current === "play" && !document.hidden) arena.update(dt);
      else arena.ambience(dt);

      if (isSlitherArena(arena)) arena.draw(ctx);
      else drawArena(ctx, arena);

      const events = arena.pullEvents();
      if (events.length && refs.ledgerRef.current) {
        const next = applyEvents(refs.ledgerRef.current, events);
        if (next !== refs.ledgerRef.current) {
          refs.ledgerRef.current = next;
          saveLedger(next);
          callbacksRef.current.onLedger(next);
        }
        const reward = events.findLast((event) => event.type === "reward");
        if (reward && reward.type === "reward") {
          callbacksRef.current.onToast(
            reward.reason === "kill"
              ? `${reward.label} закопан · +${formatSol(reward.amount)} SOL`
              : `Энергия · +${formatSol(reward.amount)} SOL`,
          );
        }
      }
      if (now - hudAt > 90) {
        callbacksRef.current.onHud(arena.snapshot());
        hudAt = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    detachInput = attachSlitherInput(arena as SlitherArena, {
      getPhase: () => refs.phaseRef.current,
      onEscape: () => callbacksRef.current.onEscape(),
      onToggleMute: () => callbacksRef.current.onToggleMute(),
    });
    cancelRaf = () => cancelAnimationFrame(raf);
    };

    void boot();

    return () => {
      cancelled = true;
      cancelRaf();
      detachInput();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasRef]);
}