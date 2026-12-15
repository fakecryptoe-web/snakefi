import type { Arena } from "@/game/arena";
import type { SlitherArena } from "@/game/slither/SlitherArena";

export type GameArena = Arena | SlitherArena;

export function isSlitherArena(arena: GameArena): arena is SlitherArena {
  return typeof (arena as SlitherArena).draw === "function";
}