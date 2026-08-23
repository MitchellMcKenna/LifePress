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
    const items = data.items || [];
    if (items.length > 0) {
      // One notification per article so each can deep-link to its item.
      // Reversed (server sends newest-first) so the newest banner stacks on
      // top. Staggered scheduleAt keeps iOS from coalescing the batch.
      // Notification id = item id + offset: stable (a re-notified item
      // replaces itself, no dupes) and clear of the 42421/42422 test ids.
      const base = Date.now() + 2000;
      CapacitorNotifications.schedule(
        items
          .slice()
          .reverse()
          .map((item, i) => ({
            id: 50000000 + item.id,
            title: item.author || "New reader item",
            body: item.title || "Open LifePress to read",
            scheduleAt: new Date(base + i * 300),
            // Tap routing: AppViewController stashes this for the SPA, which
            // opens the reader scrolled to this article.
            // Opts this notification into the long-press actions AppDelegate
            // registers (currently just "Mark as read").
            actionTypeId: "reader-item",
            extra: { route: "#/reader", itemId: item.id },
          })),
      );
      if (data.count > items.length) {
        // Server caps the list at 50; summarize the overflow.
        CapacitorNotifications.schedule([
          {
            id: 42421,
            title: "And " + (data.count - items.length) + " more reader items",
            body: "Open LifePress to read the rest",
            scheduleAt: new Date(base + items.length * 300),
            extra: { route: "#/reader" },
          },
        ]);
      }
    } else if (data.count > 0) {
      // Older server without `items` in the payload: fall back to the
      // single summary notification.
      const latest = data.latest || {};
      const detail = [latest.title, latest.author].filter(Boolean).join(" — ");
      CapacitorNotifications.schedule([
        {
          id: 42421,
          title:
            data.count === 1 ? "New item in your reader" : data.count + " new reader items",
          body: detail || "Open LifePress to read",
          scheduleAt: new Date(Date.now() + 2000),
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
