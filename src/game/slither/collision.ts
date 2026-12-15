import { SLITHER_PHYSICS } from "@/game/slither/config";
import type { Worm } from "@/game/slither/worm";

export type CollisionResult =
  | { kind: "none" }
  | { kind: "wall" }
  | { kind: "body"; victim: Worm; killer: Worm | null; headToHead: boolean };

export function checkWorldBounds(w: Worm, width: number, height: number): boolean {
  const m = SLITHER_PHYSICS.collisionHeadRadius;
  if (w.x < m || w.y < m || w.x > width - m || w.y > height - m) return true;
  return false;
}

/** Segment circles along opponent body; skip self collision for first segments. */
export function checkHeadVsBodies(
  head: Worm,
  others: Worm[],
  selfSkipSegments = 14,
): CollisionResult {
  const hr = SLITHER_PHYSICS.collisionHeadRadius;
  const br = SLITHER_PHYSICS.collisionBodyRadius;

  for (const other of others) {
    if (other.dead || other.id === head.id) continue;
    const ohr = SLITHER_PHYSICS.collisionHeadRadius;
    const hd = Math.hypot(head.x - other.x, head.y - other.y);
    if (hd < hr + ohr) {
      const winner = head.id < other.id ? head : other;
      const loser = winner === head ? other : head;
      return { kind: "body", victim: loser, killer: winner, headToHead: true };
    }
  }

  for (const other of others) {
    if (other.dead || other.id === head.id) continue;
    const segs = other.bodySegments();
    const start = other.id === head.id ? selfSkipSegments : 2;
    for (let i = start; i < segs.length; i++) {
      const s = segs[i]!;
      const d = Math.hypot(head.x - s.x, head.y - s.y);
      if (d < hr + br) {
        return { kind: "body", victim: head, killer: other, headToHead: false };
      }
    }
  }

  return { kind: "none" };
}