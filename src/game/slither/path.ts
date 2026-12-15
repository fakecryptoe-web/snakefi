export type PathPoint = { x: number; y: number };

/** Head trajectory for arc-length body sampling (Slither-style). */
export class PathHistory {
  private readonly points: PathPoint[] = [];
  private totalLen = 0;
  private readonly segmentLengths: number[] = [];

  constructor(private readonly maxPoints = 6000) {}

  clear() {
    this.points.length = 0;
    this.segmentLengths.length = 0;
    this.totalLen = 0;
  }

  push(x: number, y: number, minDist = 1.5) {
    const last = this.points[this.points.length - 1];
    if (last) {
      const dx = x - last.x;
      const dy = y - last.y;
      const d = Math.hypot(dx, dy);
      if (d < minDist) return;
      this.segmentLengths.push(d);
      this.totalLen += d;
    }
    this.points.push({ x, y });
    while (this.points.length > this.maxPoints) {
      const removed = this.segmentLengths.shift() ?? 0;
      this.totalLen -= removed;
      this.points.shift();
    }
  }

  get length() {
    return this.totalLen;
  }

  /** Point at distance `dist` behind the head (dist=0 is head). */
  sample(distBehind: number): { x: number; y: number; angle: number } {
    if (this.points.length === 0) return { x: 0, y: 0, angle: 0 };
    if (distBehind <= 0) {
      const a = this.points.length > 1 ? this.points.at(-1)! : this.points[0];
      const b = this.points.at(-2) ?? a;
      return { x: a.x, y: a.y, angle: Math.atan2(a.y - b.y, a.x - b.x) };
    }
    let remaining = distBehind;
    for (let i = this.points.length - 1; i > 0; i--) {
      const a = this.points[i]!;
      const b = this.points[i - 1]!;
      const seg = Math.hypot(a.x - b.x, a.y - b.y);
      if (remaining <= seg) {
        const t = seg > 0 ? remaining / seg : 0;
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t;
        return { x, y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
      }
      remaining -= seg;
    }
    const head = this.points[0]!;
    return { x: head.x, y: head.y, angle: 0 };
  }

  trimToLength(maxLen: number) {
    while (this.totalLen > maxLen && this.points.length > 2) {
      const removed = this.segmentLengths.shift() ?? 0;
      this.totalLen -= removed;
      this.points.shift();
    }
  }
}