/* WarungSwipe Pi SDK adapter — HONEST MODES, never a fake transaction.
 *
 * Modes:
 *  - "guest"       : opened outside Pi Browser (or SDK absent). Full gameplay,
 *                    checkout produces a DEMO receipt. No Pi moves. Ever.
 *  - "pi-sandbox"  : inside Pi Browser, app registered in Pi Developer Web
 *                    Console, sandbox:true. Real Pi SDK auth + Test-Pi payment
 *                    flow; server approval/completion endpoints required.
 *  - "pi-mainnet"  : same, sandbox:false, after Mainnet Listing approval.
 *
 * Real payments require ALL of: window.Pi present (Pi Browser), a registered
 * app (console), and a backend that approves/completes payments with the Pi
 * Platform API key (server-side only — never in this file). Until the backend
 * URLs are configured below, payWithPi() refuses rather than pretending.
 */
(function (root) {
  "use strict";
  var CONFIG = {
    sandbox: true,               // flip to false only after Mainnet Listing
    approveUrl: "",              // e.g. https://your-server.example/pi/approve
    completeUrl: ""              // e.g. https://your-server.example/pi/complete
  };
  function mode() {
    if (typeof window === "undefined" || !window.Pi) return "guest";
    return CONFIG.sandbox ? "pi-sandbox" : "pi-mainnet";
  }
  function init() {
    if (mode() === "guest") return { mode: "guest", ready: true };
    window.Pi.init({ version: "2.0", sandbox: CONFIG.sandbox });
    return { mode: mode(), ready: true };
  }
  function authenticate() {
    if (mode() === "guest")
      return Promise.resolve({ mode: "guest", user: { username: "guest" }, demo: true });
    return window.Pi.authenticate(["username", "payments"], onIncompletePayment)
      .then(function (auth) { return { mode: mode(), user: auth.user, demo: false }; });
  }
  function onIncompletePayment(payment) {
    // A previous payment was left incomplete: hand it to the backend to resolve.
    if (!CONFIG.completeUrl) { console.warn("[WarungSwipe] incomplete payment, no backend configured", payment && payment.identifier); return; }
    fetch(CONFIG.completeUrl, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: payment.identifier, txid: payment.transaction && payment.transaction.txid }) });
  }
  function payWithPi(amountPi, memo, metadata) {
    if (mode() === "guest") {
      // Explicit demo receipt — labeled, no txid, no claim of payment.
      return Promise.resolve({ demo: true, paid: false, amountPi: amountPi, memo: memo,
        receipt: "DEMO-" + Date.now().toString(36).toUpperCase(),
        note: "Guest demo mode: no Pi was moved. Open inside Pi Browser with the registered app to pay for real." });
    }
    if (!CONFIG.approveUrl || !CONFIG.completeUrl) {
      return Promise.reject(new Error("Pi backend endpoints not configured yet — refusing to start a payment that cannot be approved/completed."));
    }
    return new Promise(function (resolve, reject) {
      window.Pi.createPayment(
        { amount: amountPi, memo: memo, metadata: metadata || {} },
        {
          onReadyForServerApproval: function (paymentId) {
            fetch(CONFIG.approveUrl, { method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId: paymentId }) }).catch(reject);
          },
          onReadyForServerCompletion: function (paymentId, txid) {
            fetch(CONFIG.completeUrl, { method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId: paymentId, txid: txid }) })
              .then(function () { resolve({ demo: false, paid: true, paymentId: paymentId, txid: txid, amountPi: amountPi }); })
              .catch(reject);
          },
          onCancel: function () { reject(new Error("Payment cancelled by user.")); },
          onError: function (err) { reject(err instanceof Error ? err : new Error(String(err))); }
        });
    });
  }
  root.PiAdapter = { CONFIG: CONFIG, mode: mode, init: init, authenticate: authenticate, payWithPi: payWithPi };
})(typeof self !== "undefined" ? self : this);
