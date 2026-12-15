import {
  BLAST_R,
  BODY_R,
  BOTS,
  CRATER_R,
  GRAVITY,
  JUMP_V,
  KILL_SOL,
  LAVA_Y,
  MAX_SPEED,
  MOVE_ACCEL,
  ORB_COUNT,
  ORB_MAX,
  ORB_MIN,
  PLAYER_BELLY,
  PLAYER_COLOR,
  SHOT_GRAVITY,
  VIEW_W,
  WORLD_W,
} from "@/game/constants";
import { playSfx } from "@/game/sfx";
import { formatSol, roundSol } from "@/lib/money";
import { Terrain } from "@/game/terrain";
import type {
  Flash,
  Floater,
  GameEvent,
  HudSnapshot,
  Orb,
  Particle,
  Shot,
  Worm,
} from "@/game/types";

export type ShotIntent = "charged" | "quick" | null;

export class Arena {
  readonly terrain = new Terrain(3);
  readonly worms: Worm[] = [];
  readonly shots: Shot[] = [];
  readonly orbs: Orb[] = [];
  readonly particles: Particle[] = [];
  readonly floaters: Floater[] = [];
  readonly flashes: Flash[] = [];
  readonly player: Worm;

  cameraX = 0;
  time = 0;
  shake = 0;
  wind = 0;
  windTarget = 12;
  windTime = 6;
  lastKiller = "";

  readonly input = {
    left: false,
    right: false,
    jump: false,
    charging: false,
    shoot: null as ShotIntent,
  };

  pointer = { x: VIEW_W / 2, y: VIEW_H_HALF, inside: false };

  private events: GameEvent[] = [];
  private nextId = 1;

  constructor(purse = 0) {
    this.player = this.makeWorm({
      name: "Червь",
      isPlayer: true,
      color: PLAYER_COLOR,
      belly: PLAYER_BELLY,
      x: 900,
    });
    this.player.purse = roundSol(purse);
    this.worms.push(this.player);
    BOTS.forEach((bot, i) => {
      this.worms.push(
        this.makeWorm({
          name: bot.name,
          isPlayer: false,
          color: bot.color,
          belly: bot.belly,
          x: 1480 + i * 560,
        }),
      );
    });
    for (let i = 0; i < ORB_COUNT; i++) this.orbs.push(this.makeOrb(i));
    if (this.orbs[0]) this.orbs[0].x = this.player.x + 150;
    if (this.orbs[1]) this.orbs[1].x = this.player.x + 270;
    if (this.orbs[2]) this.orbs[2].x = this.player.x - 120;
    this.snapAll();
    this.cameraX = Math.max(0, this.player.x - VIEW_W * 0.72);
  }

  setName(name: string) {
    const clean = name.replace(/\s+/g, " ").trim().slice(0, 16);
    this.player.name = clean || "Player_01";
  }

  applySkin(color: string, belly: string) {
    this.player.color = color;
    this.player.belly = belly;
  }

  setPurse(n: number) {
    this.player.purse = roundSol(Math.max(0, n));
  }

  pullEvents(): GameEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  update(dt: number) {
    const step = Math.min(Math.max(dt, 0), 0.033);
    this.time += step;
    this.shake = Math.max(0, this.shake - step * 16);
    this.driftWind(step);

    for (const worm of this.worms) {
      if (worm.dead) {
        worm.respawn -= step;
        if (worm.respawn <= 0) this.revive(worm);
        continue;
      }
      worm.invuln = Math.max(0, worm.invuln - step);
      worm.cooldown = Math.max(0, worm.cooldown - step);
      this.think(worm, step);
      this.integrate(worm, step);
      if (!worm.dead && worm.y > LAVA_Y - 18) this.burn(worm, step);
    }

    for (let i = this.shots.length - 1; i >= 0; i--) {
      const shot = this.shots[i];
      shot.vy += SHOT_GRAVITY * step;
      shot.vx += this.wind * step;
      shot.x += shot.vx * step;
      shot.y += shot.vy * step;
      shot.life -= step;
      shot.armed -= step;
      const out =
        shot.x < -20 || shot.x > WORLD_W + 20 || shot.y > LAVA_Y + 30 || shot.life <= 0;
      const hitGround =
        shot.armed <= 0 && shot.y >= this.terrain.surface(shot.x) - 2;
      const hitWorm = shot.armed <= 0 && this.touchingWorm(shot);
      if (out || hitGround || hitWorm) {
        this.explode(shot.x, shot.y, shot.ownerId);
        this.shots.splice(i, 1);
      }
    }

    this.gatherOrbs(step);
    this.fadeFx(step);
    this.follow();
  }

  /** Menu drift: clock, wind and bobbing pickups, worms stay put. */
  ambience(dt: number) {
    const step = Math.min(Math.max(dt, 0), 0.033);
    this.time += step;
    this.driftWind(step);
    this.fadeFx(step);
  }

  explode(x: number, y: number, ownerId: number) {
    playSfx("boom");
    this.terrain.carve(x, y, CRATER_R);
    this.shake = Math.min(16, this.shake + 7);
    this.flashes.push({ x, y, life: 0.28 });
    this.burst(x, y);
    for (const worm of this.worms) {
      if (worm.dead || worm.invuln > 0) continue;
      const dx = worm.x - x;
      const dy = worm.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist > BLAST_R) continue;
      const falloff = 1 - dist / BLAST_R;
      let damage = 16 + falloff * 50;
      if (worm.id === ownerId) damage *= 0.8;
      worm.hp -= damage;
      const push = (90 * falloff) / Math.max(dist, 10);
      worm.vx += dx * push;
      worm.vy += dy * push - 80 * falloff;
      worm.grounded = false;
      this.float(worm.x, worm.y - 36, `−${Math.round(damage)}`, "#ffb4a2", -30);
      if (worm.hp <= 0) this.kill(worm, ownerId);
    }
  }

  snapshot(): HudSnapshot {
    const bots = this.worms.filter((worm) => !worm.isPlayer && !worm.dead).length;
    return {
      hp: Math.max(0, this.player.hp),
      maxHp: this.player.maxHp,
      purse: this.player.purse,
      kills: this.player.kills,
      charge: this.player.charge,
      charging: this.player.charging,
      wind: this.wind,
      aliveBots: bots,
      dead: this.player.dead,
      killer: this.lastKiller,
      respawn: Math.max(0, this.player.respawn),
    };
  }

  private makeWorm(spec: {
    name: string;
    isPlayer: boolean;
    color: string;
    belly: string;
    x: number;
  }): Worm {
    return {
      id: this.nextId++,
      name: spec.name,
      isPlayer: spec.isPlayer,
      color: spec.color,
      belly: spec.belly,
      x: spec.x,
      y: 0,
      vx: 0,
      vy: 0,
      hp: 100,
      maxHp: 100,
      facing: spec.isPlayer ? 1 : -1,
      aim: spec.isPlayer ? -0.4 : Math.PI + 0.4,
      grounded: true,
      cooldown: spec.isPlayer ? 0 : 0.6,
      charge: 0,
      charging: false,
      dead: false,
      respawn: 0,
      invuln: spec.isPlayer ? 0.4 : 0,
      kills: 0,
      purse: 0,
      move: 0,
      jumpBuffer: 0,
      aiTimer: Math.random() * 0.4,
    };
  }

  private makeOrb(seed: number): Orb {
    const orb: Orb = {
      x: 0,
      y: 0,
      value: 0,
      alive: true,
      respawn: 0,
      seed,
    };
    this.placeOrb(orb);
    return orb;
  }

  private placeOrb(orb: Orb) {
    orb.x = 180 + Math.random() * (WORLD_W - 360);
    orb.y = this.terrain.surface(orb.x) - 18;
    orb.value = roundSol(ORB_MIN + Math.random() * (ORB_MAX - ORB_MIN));
    orb.alive = true;
    orb.respawn = 0;
  }

  private snapAll() {
    for (const worm of this.worms) {
      worm.y = this.terrain.surface(worm.x) - BODY_R;
    }
    for (const orb of this.orbs) {
      orb.y = this.terrain.surface(orb.x) - 18;
    }
  }

  private think(worm: Worm, dt: number) {
    if (worm.isPlayer) {
      const { left, right } = this.input;
      worm.move = right && !left ? 1 : left && !right ? -1 : 0;
      if (this.input.jump) {
        worm.jumpBuffer = 0.14;
        this.input.jump = false;
      } else {
        worm.jumpBuffer = Math.max(0, worm.jumpBuffer - dt);
      }
      if (this.pointer.inside) {
        const wx = this.cameraX + this.pointer.x;
        const wy = this.pointer.y;
        worm.aim = Math.atan2(wy - worm.y, wx - worm.x);
        worm.facing = wx >= worm.x ? 1 : -1;
      }
      if (this.input.charging) {
        worm.charging = true;
        worm.charge = Math.min(1, worm.charge + dt / 0.85);
      }
      if (this.input.shoot) {
        const power =
          this.input.shoot === "quick" ? 0.66 : Math.max(0.36, worm.charge);
        this.fire(worm, power);
        worm.charge = 0;
        worm.charging = false;
        this.input.charging = false;
        this.input.shoot = null;
      }
      return;
    }

    worm.jumpBuffer = Math.max(0, worm.jumpBuffer - dt);
    worm.aiTimer -= dt;
    if (worm.aiTimer > 0) return;
    worm.aiTimer = 0.32 + Math.random() * 0.22;

    const player = this.player;
    if (player.dead) {
      worm.move = Math.random() < 0.5 ? -1 : 1;
      worm.facing = worm.move;
      return;
    }

    const dx = player.x - worm.x;
    const dist = Math.abs(dx);
    const los = this.clearLine(worm.x, worm.y, player.x, player.y);
    worm.facing = dx >= 0 ? 1 : -1;

    if (los && dist > 70 && dist < 760) {
      worm.move = dist > 520 ? worm.facing : 0;
      const lift = Math.min(120, dist * 0.2);
      worm.aim = Math.atan2(player.y - lift - worm.y, dx);
      worm.aim += (Math.random() - 0.5) * 0.12;
      if (worm.cooldown <= 0 && dist < 680) this.fire(worm, 0.5 + Math.random() * 0.35);
    } else {
      worm.move = dx >= 0 ? 1 : -1;
      worm.facing = worm.move;
      const ahead = this.terrain.surface(worm.x + worm.facing * 20);
      if (worm.grounded && this.terrain.surface(worm.x) - ahead > 24) {
        worm.jumpBuffer = 0.12;
      }
    }
  }

  private integrate(worm: Worm, dt: number) {
    const accel = MOVE_ACCEL * dt;
    if (worm.move !== 0) {
      worm.vx += worm.move * accel;
      if (!worm.isPlayer || !this.pointer.inside) worm.facing = worm.move;
    }
    const drag = worm.grounded ? Math.pow(0.08, dt) : Math.pow(0.45, dt);
    if (worm.move === 0) worm.vx *= drag;
    worm.vx = clamp(worm.vx, -MAX_SPEED, MAX_SPEED);

    if (worm.jumpBuffer > 0 && worm.grounded) {
      worm.vy = JUMP_V;
      worm.grounded = false;
      worm.jumpBuffer = 0;
      worm.y -= 1;
      if (worm.isPlayer) playSfx("jump");
    }

    if (!worm.grounded) worm.vy += GRAVITY * dt;
    worm.x += worm.vx * dt;
    worm.y += worm.vy * dt;
    worm.x = clamp(worm.x, 36, WORLD_W - 36);

    const ground = this.terrain.surface(worm.x) - BODY_R;
    if (worm.grounded) {
      const stepUp = worm.y - ground;
      if (stepUp > 30) {
        worm.x -= worm.vx * dt;
        worm.vx = 0;
        worm.y = this.terrain.surface(worm.x) - BODY_R;
      } else if (ground - worm.y > 26) {
        worm.grounded = false;
      } else {
        worm.y = ground;
        worm.vy = 0;
      }
    } else if (worm.vy >= 0 && worm.y >= ground) {
      worm.y = ground;
      worm.vy = 0;
      worm.grounded = true;
    }
  }

  private burn(worm: Worm, dt: number) {
    const damage = 70 * dt;
    worm.hp -= damage;
    if (worm.hp <= 0) this.kill(worm, 0);
  }

  private fire(worm: Worm, power: number) {
    if (worm.dead || worm.cooldown > 0) return;
    const speed = 400 + power * 620;
    const aim = worm.aim;
    playSfx("shot");
    this.shots.push({
      x: worm.x + Math.cos(aim) * 22,
      y: worm.y + Math.sin(aim) * 22,
      vx: Math.cos(aim) * speed + worm.vx * 0.25,
      vy: Math.sin(aim) * speed,
      ownerId: worm.id,
      life: 4.2,
      armed: 0.12,
    });
    worm.cooldown = worm.isPlayer ? 0.72 : 1.35 + Math.random() * 0.55;
    worm.vx -= Math.cos(aim) * 28;
    if (this.shots.length > 24) this.shots.shift();
  }

  private touchingWorm(shot: Shot): boolean {
    for (const worm of this.worms) {
      if (worm.dead || worm.invuln > 0) continue;
      if (worm.id === shot.ownerId && shot.life > 4) continue;
      const dx = worm.x - shot.x;
      const dy = worm.y - shot.y;
      if (dx * dx + dy * dy < 18 * 18) return true;
    }
    return false;
  }

  private kill(worm: Worm, ownerId: number) {
    if (worm.dead) return;
    worm.hp = 0;
    worm.dead = true;
    worm.vx = 0;
    worm.vy = 0;
    worm.respawn = worm.isPlayer ? 2.3 : 3.1;
    worm.charging = false;
    worm.charge = 0;
    const killer = this.worms.find((other) => other.id === ownerId);
    if (worm.isPlayer) {
      this.lastKiller =
        killer && killer.id !== worm.id ? killer.name : killer ? "Своя базука" : "Лава";
      this.input.shoot = null;
      this.input.charging = false;
      this.events.push({ type: "died", killer: this.lastKiller });
      playSfx("hurt");
    }
    if (killer?.isPlayer && killer.id !== worm.id && !worm.isPlayer) {
      killer.kills += 1;
      killer.purse = roundSol(killer.purse + KILL_SOL);
      this.float(
        worm.x,
        worm.y - 52,
        `+${formatSol(KILL_SOL)} SOL`,
        "#ffe08a",
        -24,
      );
      this.events.push({
        type: "reward",
        amount: KILL_SOL,
        total: killer.purse,
        reason: "kill",
        label: worm.name,
      });
      playSfx("coin");
    }
  }

  private revive(worm: Worm) {
    worm.dead = false;
    worm.hp = worm.maxHp;
    worm.vx = 0;
    worm.vy = 0;
    worm.x = this.findSpawn(worm);
    worm.y = this.terrain.surface(worm.x) - BODY_R;
    worm.grounded = true;
    worm.invuln = 1.15;
    worm.cooldown = 0.35;
    if (worm.isPlayer) {
      this.input.shoot = null;
      this.input.charging = false;
      this.events.push({ type: "respawn" });
    }
  }

  private findSpawn(self: Worm): number {
    for (let attempt = 0; attempt < 16; attempt++) {
      const x = 160 + Math.random() * (WORLD_W - 320);
      const steep = Math.abs(
        this.terrain.surface(x) - this.terrain.surface(x + 18),
      );
      if (steep > 26) continue;
      const crowded = this.worms.some(
        (worm) => !worm.dead && worm !== self && Math.abs(worm.x - x) < 90,
      );
      if (!crowded) return x;
    }
    return 200 + Math.random() * (WORLD_W - 400);
  }

  private gatherOrbs(dt: number) {
    for (const orb of this.orbs) {
      if (!orb.alive) {
        orb.respawn -= dt;
        if (orb.respawn <= 0) this.placeOrb(orb);
        continue;
      }
      orb.y = this.terrain.surface(orb.x) - 18;
      for (const worm of this.worms) {
        if (worm.dead) continue;
        const dx = worm.x - orb.x;
        const dy = worm.y - orb.y;
        if (dx * dx + dy * dy > 28 * 28) continue;
        orb.alive = false;
        orb.respawn = 7 + Math.random() * 5;
        if (worm.isPlayer) {
          worm.purse = roundSol(worm.purse + orb.value);
          this.float(orb.x, orb.y - 28, `+${formatSol(orb.value)} SOL`, "#ffe08a", -36);
          this.events.push({
            type: "reward",
            amount: orb.value,
            total: worm.purse,
            reason: "orb",
            label: "точка",
          });
          playSfx("coin");
        }
        break;
      }
    }
  }

  private clearLine(x0: number, y0: number, x1: number, y1: number) {
    const steps = 9;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (this.terrain.surface(x) < y - 8) return false;
    }
    return true;
  }

  private driftWind(dt: number) {
    this.windTime -= dt;
    if (this.windTime <= 0) {
      this.windTarget = (Math.random() * 2 - 1) * 90;
      this.windTime = 7 + Math.random() * 6;
    }
    this.wind += (this.windTarget - this.wind) * Math.min(1, dt * 0.8);
  }

  private follow() {
    const target = this.player.dead
      ? this.cameraX
      : clamp(this.player.x - VIEW_W * 0.42, 0, WORLD_W - VIEW_W);
    this.cameraX += (target - this.cameraX) * 0.08;
  }

  private burst(x: number, y: number) {
    const colors = ["#f4efe4", "#e7a15a", "#8a5a32", "#ffd56a"];
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 180;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 40,
        life: 0.35 + Math.random() * 0.4,
        max: 0.75,
        color: colors[i % colors.length],
        size: 2 + Math.random() * 3.5,
      });
    }
    if (this.particles.length > 200) {
      this.particles.splice(0, this.particles.length - 200);
    }
  }

  private float(x: number, y: number, text: string, color: string, vy: number) {
    this.floaters.push({ x, y, vy, text, life: 1.15, color });
    if (this.floaters.length > 20) this.floaters.shift();
  }

  private fadeFx(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vy += 280 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt;
      f.y += f.vy * dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].life -= dt;
      if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
    }
  }
}

const VIEW_H_HALF = 360;

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}
