# Gameplay rework — Slither core (Phase 1–4 bootstrap)

## Problems fixed

| Issue | Before | After |
|-------|--------|--------|
| Genre | Worms platformer (gravity, shots, terrain) | Slither-style continuous 360° movement |
| Body | Static arcs / circles on ground | Path history + arc-length segment sampling |
| World | 3400× platform strip | 7200×7200 arena, pellets, border death |
| Camera | Horizontal scroll | Smooth follow + zoom by mass |
| Boost | Charge shot | Mass drain + trail pellets |
| Mobile | Jump / fire pads | Joystick + BOOST (multi-touch) |

## Engine layout (`src/game/slither/`)

- `config.ts` — tick rate, physics, world, camera
- `path.ts` — head trajectory + `sample(distBehind)`
- `worm.ts` — snake entity, segments, input
- `world.ts` — pellets + spatial grid
- `collision.ts` — head vs body, head-to-head tie-break
- `simulation.ts` — authoritative step loop (shared with WS server)
- `bots.ts` — training opponents
- `camera.ts` / `render.ts` — pixel canvas renderer + minimap
- `SlitherArena.ts` — React/canvas adapter (HUD, ledger events)

## Multiplayer

```bash
npm run game-server   # WS :3848, 25 Hz snapshots
```

Client currently runs **local authoritative sim** with bots; wire `NEXT_PUBLIC_GAME_WS` to consume server snapshots (Phase 4 continuation).

## Assets (Phase 2 — modular pixel sprites)

| Skin | Figma node | Source | Atlas |
|------|------------|--------|-------|
| Snow Coil | `46:2168` | `public/brand/figma/skin-snow-coil.svg` | `public/brand/figma/skins/atlas/snow-coil.png` |
| Glacier | `46:2178` | `skin-glacier.svg` | `…/glacier.png` |
| Candy Cane | `46:2187` | `skin-candy-cane.svg` | `…/candy-cane.png` |
| Evergreen | `46:2195` | `skin-evergreen.svg` | `…/evergreen.png` |

Figma reference PNGs: `public/brand/figma/skins/source/*-ref.png`

Each atlas: **8 directional head frames**, **body**, **tail**, **boost** tile (cropped from static S-topology, not the whole S as one sprite).

Regenerate after art changes:

```bash
npm run build:sprites
```

Runtime loader: `src/game/slither/sprite-atlas.ts` (nearest-neighbor canvas draw).

## Still TODO (spec §18–31)

- Figma HUD parity for Classic (`73:429` / `73:605`)
- Ranked / Clan / BR / Winter mode rules on shared sim
- Full WS client prediction + reconciliation
- Pixi atlases + directional head frames per skin
- Load test on 1 vCPU / 2 GB VPS