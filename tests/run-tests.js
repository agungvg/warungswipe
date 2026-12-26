/* WarungSwipe tests — run: node tests/run-tests.js */
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const C = require("../app-core.js");
let pass = 0;
function t(name, fn) { fn(); pass++; console.log("PASS", name); }

t("menu has 12 dishes, all priced in Pi > 0", () => {
  assert.strictEqual(C.MENU.length, 12);
  C.MENU.forEach(d => { assert.ok(d.pricePi > 0 && d.name && d.stall); });
});
t("cart total sums qty and rounds to 2dp", () => {
  assert.strictEqual(C.cartTotal([{pricePi:0.85,qty:2},{pricePi:0.12,qty:1}]), 1.82);
  assert.strictEqual(C.cartTotal([]), 0);
});
t("swipe decision thresholds", () => {
  assert.strictEqual(C.swipeDecision(200), "add");
  assert.strictEqual(C.swipeDecision(-200), "skip");
  assert.strictEqual(C.swipeDecision(40), "snapback");
  assert.strictEqual(C.swipeDecision(110), "add");
});
t("addToTray merges duplicates, does not mutate input", () => {
  const d = C.MENU[0];
  const t1 = C.addToTray([], d);
  const t2 = C.addToTray(t1, d);
  assert.strictEqual(t1[0].qty, 1);
  assert.strictEqual(t2[0].qty, 2);
  assert.strictEqual(C.cartTotal(t2), C.roundPi(d.pricePi * 2));
});
t("streak: first day, same day, consecutive, broken", () => {
  assert.deepStrictEqual(C.nextStreak(null, "2026-12-26"), {count:1,lastDate:"2026-12-26",changed:true});
  assert.strictEqual(C.nextStreak({count:3,lastDate:"2026-12-26"}, "2026-12-26").count, 3);
  assert.strictEqual(C.nextStreak({count:3,lastDate:"2026-12-25"}, "2026-12-26").count, 4);
  assert.strictEqual(C.nextStreak({count:9,lastDate:"2026-12-20"}, "2026-12-26").count, 1);
});
t("quest progress caps at goal", () => {
  assert.deepStrictEqual(C.questProgress(7, 5), {done:5, goal:5, complete:true});
  assert.strictEqual(C.questProgress(2, 5).complete, false);
});
t("formatPi", () => assert.strictEqual(C.formatPi(1.8), "1.80 Pi"));

/* Pi adapter honesty: in Node there is no window.Pi -> guest mode,
   payWithPi must return a labeled demo receipt, never a paid tx. */
global.self = global;
require("../pi-adapter.js");
const A = global.PiAdapter;
t("adapter is guest mode without Pi SDK", () => assert.strictEqual(A.mode(), "guest"));
A.payWithPi(1.82, "test").then(res => {
  assert.strictEqual(res.demo, true);
  assert.strictEqual(res.paid, false);
  assert.ok(!res.txid, "guest receipt must not carry a txid");
  assert.ok(/no Pi was moved/i.test(res.note));
  pass++; console.log("PASS guest checkout is labeled demo, no fake tx");

  /* Static honesty checks on shipped files */
  const idx = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const adp = fs.readFileSync(path.join(__dirname, "..", "pi-adapter.js"), "utf8");
  assert.ok(idx.includes("GUEST DEMO") && idx.includes("no Pi moves"));
  assert.ok(idx.includes("sdk.minepi.com/pi-sdk.js"), "Pi SDK script present");
  assert.ok(adp.includes("createPayment") && adp.includes("authenticate"));
  assert.ok(!/api[_-]?key\s*[:=]\s*["'][A-Za-z0-9]/i.test(adp), "no API key in client code");
  assert.ok(fs.existsSync(path.join(__dirname, "..", "privacy.html")));
  pass++; console.log("PASS static honesty checks (demo labels, SDK, no client key, privacy page)");
  console.log("\nALL " + pass + " TESTS PASSED");
}).catch(e => { console.error("FAIL", e); process.exit(1); });
