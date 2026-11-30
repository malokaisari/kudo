# Kudo

Claim a handle, share one link, get tipped in USDC on Arc. Creators have a profile page, fans tip with a note, and every tip goes straight to the creator's wallet. A live feed, an all-time leaderboard and top supporters show the activity. Creators get an earnings chart, tip alerts, and a downloadable share card with a QR code and optional preset amount. Search any handle with Ctrl/Cmd K. Home has a live preview of the page you are claiming, a scrolling strip of the latest tips, and Today / 7 days / All time leaderboards. Supporters earn Bronze, Silver and Gold tiers, anyone can review the tips they sent, and creators can embed a tip widget on their own site.

Built with [Arc Studio](https://studio.arc.io)

## Tech stack

- React 18, Vite, TypeScript, Tailwind CSS, Framer Motion
- wagmi, viem, ConnectKit
- Solidity 0.8.28 with Foundry (contract in `contracts/Kudo.sol`)
- Arc Testnet, USDC

## Development

Prerequisites: [Bun](https://bun.sh) and [Foundry](https://book.getfoundry.sh).

```bash
bun install
bun run dev
```

Other commands:

```bash
bun run build            # production build
bun run check            # lint and typecheck
bun run contracts:build  # compile the contract
bun run contracts:test   # run contract tests
```

### Environment variables

- `VITE_KUDO_ADDRESS`: address of the deployed Kudo contract on Arc Testnet.
- `VITE_KUDO_DEPLOY_BLOCK`: block the contract was deployed at (where the live feed starts scanning).
- `RPC_PROXY_BASE_URL`, `RPC_PROXY_TOKEN`, `RPC_PROXY_CHAINS`: optional outside Arc Studio. Not read by the frontend.

## Deploying

The app is a single-page site. Single-page fallbacks are included for Netlify (`public/_redirects`) and Vercel (`vercel.json`). Set the two `VITE_` variables in your host's environment.
