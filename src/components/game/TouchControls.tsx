import { useRef, type PointerEvent, type RefObject } from "react";
import type { GameArena } from "@/game/arena-like";
import { isSlitherArena } from "@/game/arena-like";

export function TouchControls({ arenaRef }: { arenaRef: RefObject<GameArena | null> }) {
  return (
    <div className="touch-ui pointer-events-none absolute inset-x-0 bottom-8 flex items-end justify-between px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <Joystick arenaRef={arenaRef} />
      <BoostButton arenaRef={arenaRef} />
    </div>
  );
}

function Joystick({ arenaRef }: { arenaRef: RefObject<GameArena | null> }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const active = useRef(false);

  const resetKnob = () => {
    const knob = knobRef.current;
    if (knob) {
      knob.style.transform = "translate(-50%, -50%)";
    }
  };

  const aimFromTouch = (event: PointerEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    const base = baseRef.current;
    if (!arena || !base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const x = event.clientX - cx;
    const y = event.clientY - cy;
    const max = rect.width * 0.38;
    const dist = Math.hypot(x, y);
    const scale = dist > max ? max / dist : 1;
    const kx = x * scale;
    const ky = y * scale;
    const knob = knobRef.current;
    if (knob) knob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;

    if (dist < 10) return;
    const angle = Math.atan2(ky, kx);
    arena.player.aim = angle;
    arena.player.facing = Math.cos(angle) >= 0 ? 1 : -1;
    if (isSlitherArena(arena)) {
      arena.pointer.inside = true;
      arena.pointer.x = 640;
      arena.pointer.y = 360;
      const pw = arena.sim.getPlayer();
      if (pw) pw.input.aimAngle = angle;
    }
  };

  return (
    <div
      ref={baseRef}
      className="pointer-events-auto relative h-28 w-28 rounded-full border-2 border-sf-border bg-sf-surface/80"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        active.current = true;
        aimFromTouch(event);
      }}
      onPointerMove={(event) => {
        if (!active.current) return;
        aimFromTouch(event);
      }}
      onPointerUp={() => {
        active.current = false;
        resetKnob();
      }}
      onPointerCancel={() => {
        active.current = false;
        resetKnob();
      }}
    >
      <div
        ref={knobRef}
        className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-sf-lavender bg-sf-primary/90"
        style={{ transform: "translate(-50%, -50%)" }}
      />
    </div>
  );
}

function BoostButton({ arenaRef }: { arenaRef: RefObject<GameArena | null> }) {
  return (
    <button
      type="button"
      className="sf-btn-primary pointer-events-auto grid h-20 min-w-20 place-items-center !px-3 !text-[10px] uppercase"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        const arena = arenaRef.current;
        if (!arena) return;
        arena.input.charging = true;
        arena.input.jump = true;
      }}
      onPointerUp={() => {
        const arena = arenaRef.current;
        if (!arena) return;
        arena.input.charging = false;
        arena.input.jump = false;
      }}
      onPointerCancel={() => {
        const arena = arenaRef.current;
        if (!arena) return;
        arena.input.charging = false;
        arena.input.jump = false;
      }}
    >
      Boost
    </button>
  );
}