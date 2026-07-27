/**
 * Background Runner script — executes in the native BG-task JS context (NOT
 * the WKWebView; no DOM, no app code). iOS wakes it on its own schedule
 * (best-effort, >= the configured interval) and it polls the instance for
 * new reader items from notify-enabled feeds, firing a LOCAL notification.
 * This is the free-account path: no APNs, no push entitlement.
 *
 * State lives in CapacitorKV (a store private to this context) — the app
 * mirrors instance/token into it via the `syncAuth` event on boot and on
 * every auth change.
 */

addEventListener("syncAuth", (resolve, _reject, args) => {
  if (args && args.instance !== undefined) CapacitorKV.set("instance", String(args.instance));
  if (args && args.token !== undefined) CapacitorKV.set("token", String(args.token));
  resolve();
});

// Foreground diagnostics: proves permission + notification plumbing without
// waiting on iOS's background-task scheduler.
addEventListener("testNotify", (resolve) => {
  CapacitorNotifications.schedule([
    {
      id: 42422,
      title: "LifePress test",
      body: "Notifications are working — background checks will look like this.",
      // Required by the iOS runner API (README omits it); past dates clamp
      // to now, but a strictly-future date avoids a zero-length trigger.
      // 5 s so the tester can background the app to preview the lock-screen
      // presentation — staying in-app shows a banner too (willPresent).
      scheduleAt: new Date(Date.now() + 5000),
    },
  ]);
  resolve();
});

addEventListener("readerCheck", async (resolve, reject) => {
  try {
    const instance = (CapacitorKV.get("instance") || {}).value;
    const token = (CapacitorKV.get("token") || {}).value;
    if (!instance || !token) {
      resolve(); // not signed in yet — nothing to check
      return;
    }
    const since = (CapacitorKV.get("since") || {}).value;
    const qs = since ? "?since=" + encodeURIComponent(since) : "";
    const res = await fetch(instance + "/api/v1/reader/notify-check" + qs, {
      headers: { Authorization: "Bearer " + token },
    });
    if (!res.ok) throw new Error("notify-check HTTP " + res.status);
    const data = await res.json();
    // Server time as the next cursor: clock-skew-proof, and the first run
    // (no cursor) just seeds it without notifying.
    CapacitorKV.set("since", data.now);
    if (data.count > 0) {
      const latest = data.latest || {};
      const detail = [latest.title, latest.author].filter(Boolean).join(" — ");
      CapacitorNotifications.schedule([
        {
          id: 42421,
          title:
            data.count === 1 ? "New item in your reader" : data.count + " new reader items",
          body: detail || "Open LifePress to read",
          scheduleAt: new Date(Date.now() + 2000),
        },
      ]);
    }
    resolve();
  } catch (err) {
    console.error("readerCheck failed: " + err);
    reject(err);
  }
});
