/**
 * Background Runner script — executes in the native BG-task JS context (NOT
 * the WKWebView; no DOM, no app code). iOS wakes it on its own schedule
 * (best-effort, >= the configured interval) and it polls the instance for
 * new reader items from notify-enabled feeds, firing a LOCAL notification.
 * This is the free-account path: no APNs, no push entitlement.
 *
 * State lives in CapacitorKV (UserDefaults-backed, private to this context).
 * The app mirrors instance/token into it via `syncAuth` on boot and on every
 * auth change. Foreground dispatches may also pass auth in the event args —
 * that overrides KV (and sidesteps any sync race) but KV state is still
 * reported for diagnostics.
 */

function kv(key) {
  return (CapacitorKV.get(key) || {}).value || "";
}

addEventListener("syncAuth", (resolve, _reject, args) => {
  if (args && args.instance !== undefined) CapacitorKV.set("instance", String(args.instance));
  if (args && args.token !== undefined) CapacitorKV.set("token", String(args.token));
  resolve({ ok: true });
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
  resolve({ ok: true });
});

addEventListener("readerCheck", async (resolve, _reject, args) => {
  // Diagnostics travel back on resolve — never reject, or the caller
  // (and iOS) sees an opaque jsException instead of what went wrong.
  const kvAuthed = !!(kv("instance") && kv("token"));
  const status = {
    ok: false,
    kvAuthed,
    authSource: null,
    count: 0,
    lastRunAt: kv("lastRunAt") || null,
    error: null,
  };
  CapacitorKV.set("lastRunAt", new Date().toISOString());
  try {
    const instance = (args && args.instance) || kv("instance");
    const token = (args && args.token) || kv("token");
    if (!instance || !token) {
      status.error = "no auth in KV or args — signed in?";
      resolve(status);
      return;
    }
    status.authSource = args && args.instance ? "args" : "kv";
    const since = kv("since");
    const qs = since ? "?since=" + encodeURIComponent(since) : "";
    const res = await fetch(instance + "/api/v1/reader/notify-check" + qs, {
      headers: { Authorization: "Bearer " + token },
    });
    if (!res.ok) {
      status.error = "notify-check HTTP " + res.status;
      resolve(status);
      return;
    }
    const data = await res.json();
    // Server time as the next cursor: clock-skew-proof, and the first run
    // (no cursor) just seeds it without notifying.
    CapacitorKV.set("since", data.now);
    status.count = data.count;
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
          // Tap routing: AppViewController stashes this for the SPA (single
          // new item → jump to it; burst → just land on the reader)
          extra: {
            route: "#/reader",
            ...(data.count === 1 && latest.id ? { itemId: latest.id } : {}),
          },
        },
      ]);
    }
    status.ok = true;
    resolve(status);
  } catch (err) {
    status.error = String(err);
    resolve(status);
  }
});
