# SnakeFi — one-page GDD

**Fantasy:** Solana arcade where you coil through a bot arena, bank SOL from kills and orbs, flex skins, climb the leaderboard, and cash out when you connect a wallet.

**Platform:** Web (desktop + mobile touch). **Audience:** crypto arcade players. **Site:** https://snakefi.xyz

## Core loop

1. Lobby (Play / Skins / Leaderboard) with live arena preview.  
2. Enter arena — move, jump, charge bazooka, kill bots, collect orbs.  
3. Bank SOL (persists in browser ledger).  
4. Cash out via wallet modal (preview or live payout API).

## Feature index

| Feature | Status |
|---------|--------|
| Classic arena (bots + terrain) | implemented |
| SOL ledger + kills/orbs | implemented |
| Skins (4 coil colors) | implemented |
| Leaderboard (bots + player score) | implemented |
| Wallet cashout modal | implemented (preview) |
| On-chain payout API | idea |
| Phantom / Wallet Standard | idea |

## Numbers (code source of truth)

- Kill reward: `KILL_SOL` in `src/game/constants.ts`  
- Score formula: `src/lib/leaderboard.ts`  
- Skins: `src/lib/skins.ts`