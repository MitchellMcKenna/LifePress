# LifePress iOS app (Capacitor)

Bundled-SPA shell: the dashboard (native Vite build, `apps/web/dist-native`)
runs at `capacitor://localhost` and talks to the user-chosen instance over
bearer-token APIs. Multi-instance, Mastodon-client style.

## Daily workflow

```sh
pnpm --filter @lifepress/web build:native   # SPA → dist-native (base "./", no SW)
npx cap sync ios                            # copy bundle + resolve plugins
npx cap open ios                            # open in Xcode (or: xed ios/App)
# dev live-reload against the vite dev server:
LIFEPRESS_DEV_URL=http://<lan-ip>:5173 npx cap run ios
```

Simulator build/run without Xcode UI:

```sh
xcodebuild -project ios/App/App.xcodeproj -scheme App \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath /tmp/lp-derived build
xcrun simctl boot "iPhone 17"   # any available device
xcrun simctl install booted /tmp/lp-derived/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl launch booted me.lifepress.app
```

## One-time setup that requires Mitch + Apple

1. **Apple Developer Program** ($99/yr) — needed for on-device installs
   beyond 7-day free provisioning, TestFlight, App Store, push, App Groups.
2. **Signing**: Xcode → App target → Signing & Capabilities → select the team.
   Bundle id `me.lifepress.app`.
3. **Run on device**: plug in phone → select it as destination → Run.

## Share Extension (A3) — target creation is an Xcode-GUI step

The Swift + Info.plist are prewritten in `ios/ShareExtension/`. To wire up:

1. Xcode → File → New → Target… → **Share Extension** → name `ShareExtension`,
   language Swift, bundle id `me.lifepress.app.share`. Don't activate the scheme.
2. Delete the generated `ShareViewController.swift` + Info.plist in the new
   target; add the prewritten files from `ios/ShareExtension/` (File →
   Add Files…, target-member = ShareExtension only).
3. Remove the generated `MainInterface.storyboard` reference AND the
   `NSExtensionMainStoryboard` key if present (we use
   `NSExtensionPrincipalClass` instead — already in our Info.plist).
4. **App Groups**: Signing & Capabilities on BOTH targets (App and
   ShareExtension) → + Capability → App Groups → add
   `group.me.lifepress.app`. (Xcode creates the entitlement + portal config.)
5. Build & run the App target once; then share a URL from Safari →
   LifePress appears in the share sheet → app opens with composer prefilled.

Flow: extension stashes `{text,url}` JSON in the App Group UserDefaults
suite → opens `lifepress://share` → the SPA (setupShareIntake in native.ts)
consumes it via @capacitor/preferences (configured with the group suite) and
prefills the composer. No network or token in the extension (v1 fast path).

## Push (A4) — needs the APNs key

1. Portal: Certificates, Identifiers & Profiles → Keys → + → Apple Push
   Notifications service → download the `.p8` (once!), note Key ID + Team ID.
2. Xcode → App target → Signing & Capabilities → + Capability →
   **Push Notifications** (adds the aps-environment entitlement).
3. Deploy the relay (`apps/relay`) somewhere with the key:
   `APNS_KEY_PATH=… APNS_KEY_ID=… APNS_TEAM_ID=… pnpm --filter @lifepress/relay start`
   For dev/TestFlight builds set `APNS_ENV=sandbox`.
4. Instance side: set `PUSH_RELAY_URL=https://push.lifepress.me` in the
   instance .env. Flow: app "Enable notifications" (Alerts tab) → APNs token
   → POST /api/v1/push-devices → new notification row → send-push job →
   relay → APNs. Payloads are content-free by design (self-hosted content
   never transits the relay). Prune tokens the relay reports as `gone` (410).

## App Store (A5) checklist

- App Store Connect: create the app record (bundle `me.lifepress.app`).
- Screenshots (6.9" + 6.5"), description, privacy questionnaire — answers
  must match `ios/App/App/PrivacyInfo.xcprivacy`: collects email + user id +
  photos (app functionality, linked, no tracking).
- **4.2 wrapper-rejection mitigation**: review notes lead with native
  features — Share Extension, push notifications, camera capture — and the
  Mastodon-client precedent (bundled client for a federated protocol with
  user-chosen servers).
- **Demo account**: prefill instance `lifepress.me` and supply a reviewer
  demo login so the reviewer never faces an empty instance-URL wall.
- Archive: Product → Archive → Distribute → TestFlight first.

## BOTM lessons baked in (don't relearn)

- Cap 7 (SPM plugin-major deadlock risk on 8 with community plugins).
- `contentInset: 'never'` + the SPA owns `env(safe-area-inset-*)`.
- Push permission MUST be a user-initiated request (silently dropped else).
- Notification tap routing: root-level listener + deferred navigation +
  App-Group stash for cold launch.
- Cross-origin *navigation* ejects to Safari: instance traffic is fetch-only;
  OAuth connect flows must use @capacitor/browser (not yet wired — flagged).
- PrivacyInfo.xcprivacy is mandatory (incl. CA92.1 for Preferences).
