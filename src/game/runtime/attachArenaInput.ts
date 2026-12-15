import type { Arena } from "@/game/arena";
import type { GamePhase } from "@/game/scenes";
import { isMuted, setMuted } from "@/game/sfx";

type Options = {
  getPhase: () => GamePhase;
  onEscape: () => void;
  onToggleMute: () => void;
};

export function attachArenaInput(arena: Arena, options: Options) {
  const onKeyDown = (event: KeyboardEvent) => {
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (event.code === "Escape") {
      options.onEscape();
      return;
    }
    if (options.getPhase() !== "play" || event.repeat) return;
    if (event.code === "ArrowLeft" || event.code === "KeyA") arena.input.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") arena.input.right = true;
    if (event.code === "Space" || event.code === "KeyW" || event.code === "ArrowUp") {
      event.preventDefault();
      arena.input.jump = true;
    }
    if (event.code === "KeyF") arena.input.shoot = "quick";
    if (event.code === "KeyM") {
      const next = !isMuted();
      setMuted(next);
      options.onToggleMute();
    }
  };

  const onKeyUp = (event: KeyboardEvent) => {
    if (event.code === "ArrowLeft" || event.code === "KeyA") arena.input.left = false;
    if (event.code === "ArrowRight" || event.code === "KeyD") arena.input.right = false;
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  return () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
  };
}