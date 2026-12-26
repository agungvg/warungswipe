# WarungSwipe — Swipe. Order. Pay in Pi.

![WarungSwipe logo](assets/logo-512.png)

**Live demo:** https://agungvg.github.io/warungswipe/ · **Repo:** https://github.com/agungvg/warungswipe

Swipe local warung dishes into your tray and pay in Pi. Playable in 10 seconds as a guest — no wallet popup, no signup. Inside Pi Browser, the same app signs you in with Pi Auth and pays the warung through the Pi payment flow.

> **Honest mode label:** outside Pi Browser the app runs in **GUEST DEMO** mode. Checkout creates a labeled demo receipt and **no Pi moves**. Real Pi payments only happen inside Pi Browser with the app registered in the Pi Developer Web Console and a backend approving/completing payments. There are no fake transactions anywhere in this codebase.

## Why this fits Pi

Pi's core promise is real utility for everyday people. A warung meal is the most everyday purchase in Indonesia — small ticket, repeat daily, paid to a real local merchant. WarungSwipe turns that into Pi's street-level use case: swipe (fun, familiar gesture) → tray → pay in Pi → come back tomorrow for your streak. Retention is built in: daily quest, streak flame, leaderboard, share-card PNG.

## Play it

1. Open the live demo (or `index.html`).
2. Drag a dish card right to add it to your tray, left to skip — or tap ♥ / ✕, or use arrow keys.
3. Watch the coin fly to your tray; the total counts up in Pi.
4. Open the tray and check out (demo receipt in guest mode).

Signature effect: drag with rotation + ADD/SKIP stamps + edge glow, fly-out spring, gold coin arcs into the tray. Plus: live menu ticker, count-up stats, progress ring, scroll story, streak/quest, share-card PNG download, optional WebAudio pops (muted by default), `prefers-reduced-motion` respected, mobile-first.

## Architecture

```mermaid
flowchart TD
    A[Guest browser] -->|swipe / tray / demo receipt| B[WarungSwipe web app]
    C[Pi Browser] -->|Pi Auth: username + payments| B
    B --> D[pi-adapter.js]
    D -->|guest mode: labeled demo, no Pi moves| E[Demo receipt]
    D -->|Pi mode: createPayment| F[Pi Platform]
    F -->|onReadyForServerApproval| G[Backend: approve<br/>Pi Platform API key, server-only]
    F -->|onReadyForServerCompletion + txid| H[Backend: complete + reconcile order]
    G --> F
    H --> I[Warung receives Pi]
    B --> J[app-core.js<br/>menu, cart, streak, quest — unit-tested]
```

- `index.html` — the whole consumer app (vanilla JS/CSS, no build step).
- `app-core.js` — pure logic (menu, cart totals, swipe threshold, streak, quest), UMD so Node tests import it directly.
- `pi-adapter.js` — Pi SDK adapter with three explicit modes: `guest`, `pi-sandbox`, `pi-mainnet`. Refuses to start a real payment until backend approve/complete endpoints are configured.
- `privacy.html` — privacy policy page (Mainnet Listing requirement).
- `assets/logo.png` — glossy coin logo (awning + steaming bowl + swipe arrow; original artwork, no Pi trademark/logo used).
- `preview/` — preview images. `demo-video.mp4` — 45s demo video (kept out of git; see DEMO-SCRIPT.md).

## Pi integration status (honest)

| Piece | Status |
|---|---|
| Pi SDK script (`sdk.minepi.com/pi-sdk.js`) | Integrated |
| `Pi.init({version:"2.0", sandbox})` | Integrated, sandbox=true until Mainnet Listing |
| Pi Auth `authenticate(["username","payments"])` | Integrated (runs inside Pi Browser) |
| `Pi.createPayment` + approval/completion callbacks | Integrated in adapter |
| Backend approve/complete endpoints (Platform API key) | **Not yet deployed** — adapter refuses real payment until configured |
| Developer Web Console registration / PiNet / Mainnet Listing | **Pending developer (Lyso) registration** — see SUBMISSION-DRAFT.md |
| Guest demo mode | Live, clearly labeled, no fake tx |

## Tests

```bash
node tests/run-tests.js
```

10 tests: menu integrity, cart math/rounding, swipe thresholds, tray merge immutability, streak date logic, quest cap, Pi formatting, adapter guest-mode honesty (demo receipt, no txid), static checks (demo labels, SDK present, no client-side API key, privacy page exists). All passing at submission build time — see POC-REPORT.md for the run log.

## Roadmap

1. Register in Pi Developer Web Console (Hackathon tab), claim PiNet domain, sandbox-test auth + Test-Pi payment end to end.
2. Deploy tiny backend (approve/complete + order store) with Platform API key server-side.
3. Onboard 5 real warungs in one neighborhood; stall-side order view + daily Pi settlement report.
4. Mainnet Listing application; flip `sandbox:false` after approval.
5. Referral loop: invite a friend, both get streak freeze; stall-of-the-week quest.

## Evidence & gaps

Evidence: live URL, this repo, test run log in POC-REPORT.md, preview PNGs, 45s demo video.
Gaps (stated plainly): no console registration yet (needs the developer's Pi account), no backend deployed yet, menu/stalls are demo data, leaderboard is seeded demo + local device, previews/video are composed renders of the app's art system (no headless browser on the build VM), no real Pi transaction has occurred.
