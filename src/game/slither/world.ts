import { CLASSIC_WORLD } from "@/game/slither/config";

export type Pellet = {
  id: number;
  x: number;
  y: number;
  value: number;
  color: string;
  size: number;
};

const PELLET_COLORS = ["#9CEBFF", "#C4A5FF", "#FFCB79", "#73D7AF", "#9668F4"];

export class PelletField {
  pellets: Pellet[] = [];
  private nextId = 1;
  private grid = new Map<string, number[]>();
  private readonly cell = 120;

  constructor(
    public width = CLASSIC_WORLD.width,
    public height = CLASSIC_WORLD.height,
    target = CLASSIC_WORLD.pelletCount,
  ) {
    while (this.pellets.length < target) this.spawnOne();
    this.rebuildGrid();
  }

  private key(cx: number, cy: number) {
    return `${cx},${cy}`;
  }

  private cellOf(x: number, y: number) {
    return [
      Math.floor(x / this.cell),
      Math.floor(y / this.cell),
    ] as const;
  }

  rebuildGrid() {
    this.grid.clear();
    for (const p of this.pellets) {
      const [cx, cy] = this.cellOf(p.x, p.y);
      const k = this.key(cx, cy);
      const list = this.grid.get(k) ?? [];
      list.push(p.id);
      this.grid.set(k, list);
    }
  }

  spawnOne(x?: number, y?: number, value = 1) {
    const pad = 80;
    const px = x ?? pad + Math.random() * (this.width - pad * 2);
    const py = y ?? pad + Math.random() * (this.height - pad * 2);
    const size = value > 2 ? 6 : value > 1.2 ? 4.5 : 3;
    const pellet: Pellet = {
      id: this.nextId++,
      x: px,
      y: py,
      value,
      size,
      color: PELLET_COLORS[Math.floor(Math.random() * PELLET_COLORS.length)]!,
    };
    this.pellets.push(pellet);
    return pellet;
  }

  remove(id: number) {
    this.pellets = this.pellets.filter((p) => p.id !== id);
  }

  queryRadius(x: number, y: number, r: number): Pellet[] {
    const [cx, cy] = this.cellOf(x, y);
    const cr = Math.ceil(r / this.cell) + 1;
    const out: Pellet[] = [];
    for (let dx = -cr; dx <= cr; dx++) {
      for (let dy = -cr; dy <= cr; dy++) {
        const ids = this.grid.get(this.key(cx + dx, cy + dy));
        if (!ids) continue;
        for (const id of ids) {
          const p = this.pellets.find((q) => q.id === id);
          if (p && Math.hypot(p.x - x, p.y - y) < r + p.size) out.push(p);
        }
      }
    }
    return out;
  }

  scatterDeath(x: number, y: number, mass: number) {
    const count = Math.min(48, Math.floor(mass * 1.8));
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * 40 + 8;
      this.spawnOne(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.2 + Math.random() * 2);
    }
    this.rebuildGrid();
  }
}