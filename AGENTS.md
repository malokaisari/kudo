# Kudo

> Built with Arc Studio - money-powered apps in minutes

## What This App Does

Social USDC tipping on Arc Testnet. Creators claim a permanent handle and profile; fans tip USDC with a note. Tips go straight from the tipper to the creator (no custody, no fee). Home shows a live tip feed, on-chain top-10 leaderboard and newest creators.

## Tech Stack

- Frontend: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion
- Web3: wagmi v2, viem v2, ConnectKit (injected wallets)
- Contracts: Solidity 0.8.28 + Foundry. `contracts/Kudo.sol`. Build `bun run contracts:build`.
- Chain: Arc Testnet (5042002). USDC ERC-20 (6 decimals) `0x3600000000000000000000000000000000000000`

## Deployed

- Kudo (Arc Testnet): `0x2691ebaf4bb0c1ed4abd1edc5371f7eda7109cc7`, tx `0xe200684d46a391bd789372df4feaa246a9395be5846748b6031128dcb2b65e34`, block 74930645
- Address and deploy block live in `.env` as `VITE_KUDO_ADDRESS` / `VITE_KUDO_DEPLOY_BLOCK`. Restart the dev server after changing them.

## Key Files

- `src/App.tsx` - route switch (`/`, `/u/:handle`, `/me`) using the tiny router in `src/lib/router.tsx`
- `src/lib/kudo.ts` - contract address, ABI, types
- `src/hooks/useKudo.ts` - contract reads and the incremental tip-event scanner (never scans from block 0)
- `src/components/` - Home, ProfilePage, MePage, TipCard, ProfileForm, LiveFeed, Leaderboard
- `contracts/Kudo.sol` - handles, profiles, tips, bounded on-chain top-10

## Notes

- Arc RPC rejects `eth_getLogs` ranges of 10,000 blocks; the tip scanner in `src/hooks/useKudo.ts` uses 5,000-block chunks and splits on error.
- Contract integration suite (53 checks, fork of Arc Testnet) passed against the deployed address.
- Features: live feed with times, top supporters, earnings chart, tip alerts (toast), share card PNG + QR (`qrcode`), `?amount=` prefilled tip links, Ctrl/Cmd K search.

- Also: hero live preview (`HeroPreview`, follows the typed handle), tip `Ticker`, leaderboard tabs Today / 7 days / All time (windows are computed from tip events that have a timestamp), creator dashboard tiles + getting-started checklist, supporter tiers ($5/$25/$100), "Tips you sent" (event filter on the indexed `from`), `/embed/:handle` iframe widget, error boundary, lazy-loaded share card and search.

## Design

Arc Light, Space Grotesk + DM Sans, glass cards, 8 profile color themes in `src/lib/theme.ts`. Keep copy minimal.

## Share links

- Use `buildShareLink()` from `src/lib/share.ts` for every link a user copies or sends (see `src/hooks/useShare.ts`).
- Shareable state lives in the URL path (`/u/:handle`) or query. Never put secrets in the path or query.
- Keep the `installShareSync()` call in `src/main.tsx`.
- SPA fallbacks: `public/_redirects` (Netlify), `vercel.json` (Vercel).

## To Run

```bash
bun install
bun run dev
```
