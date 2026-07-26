import type { CapacitorConfig } from "@capacitor/cli";

/**
 * LifePress iOS shell: bundles the dashboard SPA (native Vite build with
 * base "./" → apps/web/dist-native) and talks to the user-chosen instance
 * over bearer-token APIs. contentInset 'never' because the SPA owns its
 * safe-area padding (BOTM lesson: 'always' double-counts).
 *
 * Dev live-reload: LIFEPRESS_DEV_URL=http://<lan-ip>:5173 npx cap run ios
 */
const devUrl = process.env.LIFEPRESS_DEV_URL;

const config: CapacitorConfig = {
  appId: "me.lifepress.app",
  appName: "LifePress",
  webDir: "apps/web/dist-native",
  ios: {
    contentInset: "never",
  },
  plugins: {
    // Shared suite so the Share Extension can hand the app a pending share
    Preferences: { group: "group.me.lifepress.app" },
    // Free-account notification path: iOS periodically wakes the runner
    // (best-effort; interval is a floor, not a schedule) to poll for new
    // reader items and fire a local notification. Label must match
    // BGTaskSchedulerPermittedIdentifiers in Info.plist.
    BackgroundRunner: {
      label: "me.lifepress.app.check",
      src: "runners/reader-check.js",
      event: "readerCheck",
      repeat: true,
      interval: 15,
      autoStart: true,
    },
  },
  ...(devUrl ? { server: { url: devUrl, cleartext: true } } : {}),
};

export default config;
