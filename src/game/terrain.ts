import { LAVA_Y, WORLD_W } from "@/game/constants";

export class Terrain {
  readonly heights: Float32Array;

  constructor(seed = 1) {
    this.heights = new Float32Array(WORLD_W);
    this.generate(seed);
  }

  private generate(seed: number) {
    const rnd = mulberry(seed);
    for (let x = 0; x < WORLD_W; x++) {
      const n =
        Math.sin(x * 0.007 + seed) * 78 +
        Math.sin(x * 0.019 + 1.4) * 34 +
        Math.sin(x * 0.047 + 0.6) * 12;
      this.heights[x] = 468 + n;
    }
    for (let k = 0; k < 5; k++) {
      const cx = 280 + rnd() * (WORLD_W - 560);
      const r = 70 + rnd() * 120;
      const lift = 30 + rnd() * 70;
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        if (x < 0 || x >= WORLD_W) continue;
        const dx = (x - cx) / r;
        this.heights[x] -= lift * Math.exp(-dx * dx * 2.2);
      }
    }
    for (let x = 0; x < WORLD_W; x++) {
      this.heights[x] = clamp(this.heights[x], 300, LAVA_Y - 28);
    }
  }

  surface(x: number): number {
    if (x <= 0) return this.heights[0];
    if (x >= WORLD_W - 1) return this.heights[WORLD_W - 1];
    const i = Math.floor(x);
    const t = x - i;
    return this.heights[i] * (1 - t) + this.heights[i + 1] * t;
  }

  carve(cx: number, cy: number, radius: number) {
    const r = Math.ceil(radius);
    const left = Math.max(0, Math.floor(cx - r));
    const right = Math.min(WORLD_W - 1, Math.ceil(cx + r));
    for (let x = left; x <= right; x++) {
      const dx = x - cx;
      const reach = radius * radius - dx * dx;
      if (reach <= 0) continue;
      const dy = Math.sqrt(reach);
      const top = cy - dy;
      const bottom = Math.min(LAVA_Y + 8, cy + dy);
      if (this.heights[x] < bottom && this.heights[x] > top - 10) {
        this.heights[x] = bottom;
      }
    }
  }
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function mulberry(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
