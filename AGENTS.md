<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## SnakeFi game dev

Custom canvas game (not Phaser). Follow **phaser-core** separation from
[gamedev-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills):

- Rules/simulation: `src/game/` — no React imports.
- Scenes: `menu` | `play` | `cashout` in `src/game/scenes.ts`.
- Loop: `src/hooks/useArenaLoop.ts`.
- React UI only in `src/components/game/` and `src/components/snakefi/`.

Install skills locally: `npx skills add gamedev-skills/awesome-gamedev-agent-skills -a cursor`

Design docs: `docs/GDD.md`, `docs/ARCHITECTURE.md`.
