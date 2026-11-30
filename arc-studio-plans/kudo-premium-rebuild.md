## Implementation Plan: Kudo Premium Rebuild

### Summary
Rebuild the Kudo front end into a production-quality creator tipping product on Arc Testnet. Work happens in four stages, each ending with a stop and a summary so the user can check the preview before the next one. The smart contract, the handle claim flow and the USDC settlement stay exactly as they are.

### Architecture
- Blockchain: Arc Testnet, USDC (6 decimals). No contract changes, no redeploy. Address stays 0x2691ebaf4bb0c1ed4abd1edc5371f7eda7109cc7.
- Contract: Kudo.sol untouched. Same calls: claim, updateProfile, tip, plus the existing reads.
- Frontend: React, Vite, wagmi, viem, ConnectKit, Tailwind, framer-motion. Small built-in router extended with /:handle, a 404 route, and /u/:handle kept as an alias.
- Wallet: ConnectKit, injected wallets (unchanged).
- Delivery: one local git commit per stage so Stage 4 (dark mode) can be reverted on its own. Commits stay in the sandbox until the user pushes.

### Decisions (open to change)
1. "For creators", "For tippers" and the FAQ do not exist today, only "Three steps" does. Stage 1 builds them in plain form so the render bug can be verified. Visual polish for them is in Stage 3.
2. Mint accent: fills use mint with navy text, links use a deeper green for contrast.
3. Fonts: Bricolage Grotesque for headlines, DM Sans for body.
4. Reserved names for /:handle: me, u, embed, claim, faq, about, creators, tippers, explore, leaderboard, search, settings, help, terms, privacy, admin, api, kudo. The claim form blocks them. A handle already claimed with one of these names stays reachable at /u/handle (the contract cannot block them).
5. The UI cannot be viewed in the sandbox. Every stage is checked with lint, typecheck and build; the user judges the result in the preview.

### Files to Create/Modify

Stage 1: bug fixes only
1. src/components/Home.tsx - remove entrance patterns that hide content; sections visible on first paint every load; id="how-it-works" with scroll margin under the sticky header; secondary "See how tipping works" button with smooth scroll.
2. src/components/Leaderboard.tsx, src/components/HowItWorks.tsx - drop in-view reveal animations.
3. src/components/ForCreators.tsx, src/components/ForTippers.tsx, src/components/Faq.tsx (new) - plain content blocks and a smooth accordion.
4. src/components/CommandPalette.tsx - result list with arrow keys and highlighted row; Enter confirms; free handle goes to /me?handle=..., taken handle opens the creator page.
5. src/components/Modal.tsx - solid background from the first frame; animate only transform and a short backdrop fade (under 200ms).
6. src/components/MePage.tsx - when disconnected or without a handle, show the claim form inline.
7. src/main.tsx, src/index.css - fix the wallet modal: theme variables, stacking order versus the Studio watermark, any global CSS leaking into it, so every option including "More Available" is visible and clickable.
8. src/App.tsx - remove the page fade wrapper that delays content.

Stage 2: new pages
1. src/lib/router.tsx - /:handle, reserved names, 404 route, keep /u/:handle; unknown routes render 404.
2. src/lib/kudo.ts - reserved names list and isReserved().
3. src/components/NotFound.tsx (new) - 404 page and "handle is free" variant with claim button.
4. src/components/ProfilePage.tsx, src/components/TipCard.tsx - public creator page; presets 1/5/10/25 plus custom amount, optional message, explicit states (waiting for signature, pending, confirmed, failed with retry); recent supporters feed; mobile sticky tip button opening the tip card as a bottom sheet.
5. src/hooks/useSend.ts - report "submitted" after the wallet signs so the UI can show pending separately (settlement logic unchanged).
6. src/components/MePage.tsx, src/components/QrCode.tsx (new) - dashboard: total received, tip count, recent tips, copy link with feedback, inline QR, share buttons (X, Telegram, WhatsApp, system share).
7. src/hooks/useShare.ts, ShareBar.tsx, EmbedCode.tsx, ShareCard.tsx - links use /:handle.

Stage 3: premium polish
1. index.html, src/index.css - new fonts, layered shadows, grain or gradient mesh in the hero, mint accent tokens.
2. Header.tsx, Footer.tsx - live Arc Testnet network badge; footer with contract address and copy button.
3. ui.tsx - toast helper, skeleton set, gradient placeholder avatars.
4. Leaderboard.tsx, Fresh.tsx, Supporters.tsx, LiveFeed.tsx, Ticker.tsx - designed empty states with gradient avatars, skeleton loading.
5. All actions: success and error toasts (claim, update, approve, tip, copy, share).
6. Micro interactions: hover and press, animated counters, FAQ accordion, copy feedback, checkmark and confetti after a confirmed tip. All under 300ms except confetti.
7. Hero and card polish: Home.tsx, HeroPreview.tsx, ClaimBox.tsx, HowItWorks.tsx.

Stage 4: dark mode (isolated)
1. src/index.css - dark palette as CSS variables under [data-theme="dark"].
2. Replace hard-coded colors with token classes across components.
3. src/components/ThemeToggle.tsx (new), Header.tsx - toggle, saved choice, follows system preference by default.
4. index.html - inline script to set the theme before first paint.
5. src/main.tsx - ConnectKit theme follows the mode. Share card PNG stays light.

### Build Sequence
1. Stage 1: implement the 8 bug-fix items, run lint, typecheck, build, commit "Stage 1: bug fixes". Stop and summarize.
2. Stage 2: routing and reserved names, 404, creator page with transaction states and sticky mobile button, dashboard with QR and share. Verify /u/:handle and /embed/:handle still work. Commit. Stop and summarize.
3. Stage 3: design system, footer and network badge, toasts, skeletons, empty states, micro interactions. Commit. Stop and summarize.
4. Stage 4: dark mode only, committed separately so git revert removes it cleanly. Stop and summarize.

### Done When
- [ ] Home sections (How it works, For creators, For tippers, FAQ) visible on first paint, on every load and every return to home.
- [ ] Search: arrow keys and Enter work; free handle opens the claim flow, taken handle opens that creator page; dialog background solid from the first frame.
- [ ] /me always shows the claim form inline when there is no handle.
- [ ] /:handle shows a creator page; nonexistent handles and unknown routes show the 404 page, never the homepage; /u/:handle still works.
- [ ] "See how tipping works" smooth scrolls to the right section below the sticky header.
- [ ] Wallet modal shows every option, including "More Available", all clickable.
- [ ] No entrance animation over 300ms; no content hidden on load.
- [ ] Tip page shows waiting for signature, pending, confirmed and failed states; sticky tip button on small screens.
- [ ] Dashboard shows received, tip count, recent tips, copy with feedback, QR and share buttons.
- [ ] Empty states use gradient placeholder avatars; skeletons replace blank loading; every action shows a toast.
- [ ] Footer shows Arc Testnet badge and a copyable contract address.
- [ ] Dark mode is complete and removable by reverting one commit.
- [ ] Lint, typecheck and build pass after every stage.
- [ ] Contract, claim flow and USDC settlement unchanged.

## Ready to build?
