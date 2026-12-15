# SnakeFi.xyz — Phase 1 audit (2025-12-07)

## Repository (pre–Phase 1)

- **Stack:** Next.js 16.5, React 19, Tailwind 4, TypeScript.
- **Game:** Client-side canvas arena (`src/game/*`), local ledger, single-player style bots.
- **UI:** V3.1 landing pieces, lobby frame 04, wallet modal + Turnstile gate.
- **Deploy:** PM2, standalone build, port 3847, VPS `193.5.250.131`.

## Figma (V3.1 / V3.2)

| Area | Node | Status |
|------|------|--------|
| Landing desktop | 46:954 | Partially implemented |
| Arena selection | 73:83 | Phase 1 scaffold |
| Global header V3.2 | 73:84 | Implemented `GlobalNav` |
| UI kit | 46:1644 | Tokens aligned |
| Mobile / HUD / Profile | various | Phase 2+ |

Assets persisted under `public/brand/figma/v31/`, `v32/`.

## Phase 1 delivered

1. Design tokens (`src/lib/design-tokens.ts`, `globals.css`).
2. **GlobalNav** (HOME, ARENAS, PASS, SKINS, RANKS + mobile MORE).
3. App router: `/` landing, `/arenas`, `/play/classic`, stubs for ecosystem pages.
4. Site shell with wallet modal wiring.
5. Arena grid with honest **Coming soon** on unfinished modes.

## Not in Phase 1

- Colyseus / server-authoritative multiplayer
- PostgreSQL models
- PixiJS migration
- Full landing sections (6 arena previews, roadmap, FAQ, etc.)
- Ranked / BR / Clan / Winter live modes

## Local run

```bash
npm install
npm run dev
# https://localhost:3847 — use published app URL for UI review
```

## Next: Phase 2

Core engine refactor (head/body segments), Classic + Training on shared config, mobile HUD.