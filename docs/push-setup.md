# Push notifications

LifePress iOS has two notification paths. Both are opt-in per feed (the 🔔
bell in Following, or "Notify on all feeds").

| | Local (background fetch) | Remote (APNs relay) |
|---|---|---|
| Apple account | Free personal team OK | **Paid Developer Program required** |
| Latency | iOS-throttled: 15 min to hours; nothing if force-quit | Real-time, app closed or not |
| Server pieces | none | relay container + PUSH_RELAY_URL |
| Status | **active by default** | built, dormant until configured |

## Local path (works today, free account)

Already wired; nothing to configure. How it works:

- `capacitor.config.ts` registers a Background Runner
  (`runners/reader-check.js`, label `me.lifepress.app.check`) that iOS wakes
  periodically (`UIBackgroundModes` fetch/processing in Info.plist).
- The runner polls `GET /api/v1/reader/notify-check?since=<cursor>` with the
  bearer token the app mirrors into its KV store (`syncAuth` event, fired on
  boot and on every auth change).
- New items from notify-enabled feeds → local notification. The `since`
  cursor uses server time (`now` in the response), so client clock skew
  can't double- or under-notify.

Caveats: iOS decides the real wake cadence (the 15-min interval is a floor),
and won't wake a force-quit app. That's the free-account tax.

## Remote path — the flip when the paid account exists

Server side (droplet):

1. developer.apple.com → Certificates, IDs & Profiles → Keys → create an
   **APNs Auth Key**. Download `AuthKey_<KEYID>.p8` (one-time download).
2. On the droplet: `mkdir /opt/lifepress/apns` and copy the key there as
   `AuthKey.p8`.
3. In `/opt/lifepress/.env` set:
   - `PUSH_RELAY_URL=http://relay:3100`
   - `APNS_KEY_ID=<10-char key id>`
   - `APNS_TEAM_ID=D7669Q3JUM`
   - `APNS_ENV=production` (`sandbox` for Xcode-installed dev builds)
4. `docker compose --profile push up -d --build` (the relay only starts with
   the `push` profile; without it compose ignores the service).

App side (Xcode, one toggle):

5. Target **App** → Signing & Capabilities → **+ Capability** → Push
   Notifications (adds the `aps-environment` entitlement — this is the step
   a free team cannot do).
6. Rebuild/reinstall. In the app: Notifications tab → Enable push. On a
   free account this now fails fast (registrationError) instead of
   pretending to work.

The relay is content-free by design: instances send `{deviceTokens,
payload}` where the payload is a count, never item content, so the machine
holding Apple credentials never sees what you read.

Worker → relay calls use plain `fetch` (not the SSRF-guarded connector
fetch) because `PUSH_RELAY_URL` is operator config and usually an internal
compose hostname.
