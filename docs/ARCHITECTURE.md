# SnakeFi architecture

Canvas arcade (custom 2D, not Phaser) with a **Phaser-style split**: game rules stay in `src/game/`, React only owns screens and wallet UI.

## Layers

| Layer | Path | Role |
|-------|------|------|
| Scenes | `src/game/scenes.ts` | `menu` \| `play` \| `cashout` |
| Rules | `src/game/arena.ts`, `terrain.ts`, `constants.ts` | Simulation, no React |
| Render | `src/game/draw.ts` | Canvas drawing |
| Runtime | `src/game/runtime/attachArenaInput.ts` | Keyboard → arena input |
| Loop | `src/hooks/useArenaLoop.ts` | rAF, ledger events, boot once |
| UI shells | `src/components/snakefi/*`, `src/components/game/*` | Lobby, HUD, touch |
| Web3 | `src/lib/ledger.ts`, `/api/payout`, `AgentWithdrawModal` | SOL ledger + cashout |

## Agent skills

Install [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) for Cursor:

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -a cursor
```

Use **phaser-core** (scene + rules separation), **game-ui-ux**, **game-docs**, **input-systems** when extending features.

## Deploy

Production: `npm run build` → `postbuild` copies assets into `.next/standalone/` → `npm start` → Node on port **3847**, nginx in front. Domain: **snakefi.xyz**.