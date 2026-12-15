import { PathHistory } from "@/game/slither/path";
import { SLITHER_PHYSICS } from "@/game/slither/config";

export type WormId = string;

export type SnakeInput = {
  /** World target direction (radians); NaN = hold heading */
  aimAngle: number;
  boost: boolean;
};

export type WormSnapshot = {
  id: WormId;
  name: string;
  skinId: string;
  x: number;
  y: number;
  angle: number;
  mass: number;
  boost: boolean;
  dead: boolean;
  kills: number;
  score: number;
  color: string;
  belly: string;
  isPlayer?: boolean;
};

export class Worm {
  readonly path = new PathHistory();
  angle = 0;
  x = 0;
  y = 0;
  mass: number = SLITHER_PHYSICS.startMass;
  boost = false;
  dead = false;
  respawnTimer = 0;
  kills = 0;
  score = 0;
  name: string;
  skinId: string;
  color: string;
  belly: string;
  isPlayer: boolean;
  isBot: boolean;
  invuln = 0;
  boostDropAccumulator = 0;

  input: SnakeInput = { aimAngle: NaN, boost: false };

  constructor(
    readonly id: WormId,
    opts: {
      name: string;
      skinId: string;
      color: string;
      belly: string;
      isPlayer?: boolean;
      isBot?: boolean;
    },
  ) {
    this.name = opts.name;
    this.skinId = opts.skinId;
    this.color = opts.color;
    this.belly = opts.belly;
    this.isPlayer = !!opts.isPlayer;
    this.isBot = !!opts.isBot;
  }

  get segmentCount() {
    return Math.max(8, Math.floor(this.mass / SLITHER_PHYSICS.massPerPellet) + 6);
  }

  get lengthPx() {
    return this.segmentCount * SLITHER_PHYSICS.segmentSpacing;
  }

  bodySegments(): { x: number; y: number; angle: number; i: number }[] {
    const out: { x: number; y: number; angle: number; i: number }[] = [];
    const n = this.segmentCount;
    for (let i = 0; i < n; i++) {
      const d = i * SLITHER_PHYSICS.segmentSpacing;
      const s = this.path.sample(d);
      out.push({ x: s.x, y: s.y, angle: s.angle, i });
    }
    return out;
  }

  resetAt(x: number, y: number, angle: number) {
    this.path.clear();
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.mass = SLITHER_PHYSICS.startMass;
    this.boost = false;
    this.dead = false;
    this.respawnTimer = 0;
    this.boostDropAccumulator = 0;
    this.invuln = 1.2;
    for (let i = 0; i < 12; i++) {
      const bx = x - Math.cos(angle) * i * SLITHER_PHYSICS.segmentSpacing;
      const by = y - Math.sin(angle) * i * SLITHER_PHYSICS.segmentSpacing;
      this.path.push(bx, by, 0.5);
    }
  }

  toSnapshot(): WormSnapshot {
    return {
      id: this.id,
      name: this.name,
      skinId: this.skinId,
      x: this.x,
      y: this.y,
      angle: this.angle,
      mass: this.mass,
      boost: this.boost,
      dead: this.dead,
      kills: this.kills,
      score: this.score,
      color: this.color,
      belly: this.belly,
      isPlayer: this.isPlayer,
    };
  }
}

export function lerpAngle(a: number, b: number, t: number) {
  let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + d * t;
}