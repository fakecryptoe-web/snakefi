export type Worm = {
  id: number;
  name: string;
  isPlayer: boolean;
  color: string;
  belly: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  aim: number;
  grounded: boolean;
  cooldown: number;
  charge: number;
  charging: boolean;
  dead: boolean;
  respawn: number;
  invuln: number;
  kills: number;
  purse: number;
  move: -1 | 0 | 1;
  jumpBuffer: number;
  aiTimer: number;
};

export type Shot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ownerId: number;
  life: number;
  armed: number;
};

export type Orb = {
  x: number;
  y: number;
  value: number;
  alive: boolean;
  respawn: number;
  seed: number;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
};

export type Floater = {
  x: number;
  y: number;
  vy: number;
  text: string;
  life: number;
  color: string;
};

export type Flash = {
  x: number;
  y: number;
  life: number;
};

export type GameEvent =
  | {
      type: "reward";
      amount: number;
      total: number;
      reason: "kill" | "orb";
      label: string;
    }
  | { type: "died"; killer: string }
  | { type: "respawn" };

export type HudSnapshot = {
  hp: number;
  maxHp: number;
  purse: number;
  kills: number;
  charge: number;
  charging: boolean;
  wind: number;
  aliveBots: number;
  dead: boolean;
  killer: string;
  respawn: number;
};
