/** Classic arena — shared simulation constants (tune via playtesting). */
export const SLITHER_TICK_HZ = 25;
export const SLITHER_FIXED_DT = 1 / SLITHER_TICK_HZ;

export const CLASSIC_WORLD = {
  width: 7200,
  height: 7200,
  pelletCount: 420,
  maxPlayers: 24,
  botCount: 8,
} as const;

export const SLITHER_PHYSICS = {
  baseSpeed: 168,
  boostSpeed: 298,
  turnRate: 3.8,
  boostDrainPerSec: 6.5,
  boostPelletDropEvery: 0.055,
  minMass: 12,
  startMass: 22,
  massPerPellet: 0.35,
  segmentSpacing: 12,
  headRadius: 11,
  bodyRadius: 9,
  collisionHeadRadius: 10,
  collisionBodyRadius: 8,
  pointerDeadZone: 28,
  respawnDelay: 2.2,
} as const;

export const SLITHER_CAMERA = {
  zoomMin: 1,
  zoomMax: 0.62,
  zoomMassScale: 0.0018,
  smooth: 0.12,
} as const;

export const VIEW = {
  width: 1280,
  height: 720,
} as const;