import type { SlitherArena } from "@/game/slither/SlitherArena";
import type { GamePhase } from "@/game/scenes";
import { isMuted, setMuted } from "@/game/sfx";

type Options = {
  getPhase: () => GamePhase;
  onEscape: () => void;
  onToggleMute: () => void;
};

export function attachSlitherInput(arena: SlitherArena, options: Options) {
  let boosting = false;

  const setBoost = (value: boolean) => {
    boosting = value;
    arena.input.charging = value;
    arena.input.jump = value;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (event.code === "Escape") {
      options.onEscape();
      return;
    }
    if (options.getPhase() !== "play" || event.repeat) return;
    if (event.code === "Space") {
      event.preventDefault();
      setBoost(true);
    }
    if (event.code === "KeyM") {
      const next = !isMuted();
      setMuted(next);
      options.onToggleMute();
    }
  };

  const onKeyUp = (event: KeyboardEvent) => {
    if (event.code === "Space") setBoost(false);
  };

  const onMouseDown = () => {
    if (options.getPhase() === "play") setBoost(true);
  };
  const onMouseUp = () => setBoost(false);

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("mousedown", onMouseDown);
  window.addEventListener("mouseup", onMouseUp);

  return () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("mousedown", onMouseDown);
    window.removeEventListener("mouseup", onMouseUp);
    if (boosting) setBoost(false);
  };
}