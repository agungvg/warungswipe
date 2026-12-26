# WarungSwipe — Proof-of-Concept Report

Build date: 26 Dec 2026. Hackathon: Pi Next (deadline 5 Jan 2027 23:59 PST / 6 Jan 2027 14:59 WIB). Prize pool 200,000 USDT (Judges 25k/15k/10k; Community 150k, up to 2 teams). Participants count: not published by organizers.

## What was built
Consumer swipe-order web app: 12-dish warung menu, drag-to-swipe deck (rotation, stamps, edge glow, fly-out), coin-flight to tray, Pi-denominated totals, tray drawer checkout, streak + daily quest (localStorage), seeded demo leaderboard + local player, share-card PNG (canvas), menu ticker, count-up stats, scroll story, reduced-motion support, optional sound, mobile-first. Pi SDK adapter with guest / sandbox / mainnet modes. Privacy policy page. Logo + 3 preview PNGs + 45s demo video.

## Judge criteria mapping
| Criterion (typical Pi Next judging) | Evidence in this build | Honest status |
|---|---|---|
| Real utility for Pi users | Everyday food ordering paid in Pi; small-ticket repeat purchase | Concept + working guest app; real merchant onboarding pending |
| Pi Auth integration | `Pi.authenticate(["username","payments"])` in pi-adapter.js | Code integrated; needs console registration + Pi Browser to exercise |
| Pi payments integration | `Pi.createPayment` with server approval/completion callbacks; incomplete-payment handler | Code integrated; backend endpoints not yet deployed — adapter refuses payment until configured (by design) |
| User experience / fun | 10-second guest play, signature swipe gesture, coin flight, streak/quest/share loop | Live and playable |
| Retention / growth loop | Daily quest, streak, leaderboard, share-card PNG | Implemented (local device scope) |
| Mainnet Listing readiness | English name/description, trademark-safe original logo, preview images, privacy policy page, demo video ≤3 min | Assets ready; console registration + PiNet + listing application pending developer |
| Honesty / no fake activity | Guest mode labeled everywhere; demo receipt carries no txid; test asserts it | Verified by automated test |
| Technical quality | Pure core module + 10 Node tests, no build step, reduced-motion, mobile-first | Tests passing (log below) |

## Test evidence
Command: `node tests/run-tests.js` — 10/10 PASS (menu integrity, cart math, swipe thresholds, tray merge, streak logic, quest cap, Pi formatting, adapter guest honesty, static honesty checks). Full log reproduced in the repo README build notes; re-runnable by any judge in seconds.

## Demo video
`demo-video.mp4`, 45 seconds, 1280×720 H.264 (ffprobe-verified), under the 3-minute cap. Composed from the app's art system; a screen-recorded Pi Browser walkthrough replaces it after console registration (see DEMO-SCRIPT.md).

## Gaps (plain)
1. No Pi Developer Web Console registration yet — requires the developer's Pi account (all team members must register in the Hackathon tab).
2. Backend approve/complete service not deployed; no real or Test-Pi transaction has occurred yet.
3. Menu, stalls, prices, and leaderboard are demo data; no merchant has been onboarded.
4. Previews/video are composed renders, not browser screenshots (build VM has no headless Chrome).
5. PiNet domain not yet claimed; Mainnet Listing not yet applied for.
