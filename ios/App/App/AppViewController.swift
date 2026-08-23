import Capacitor
import UserNotifications

/// Subclass hook for iOS-native WebView behaviors Capacitor doesn't expose
/// via capacitor.config.ts (BOTM pattern).
class AppViewController: CAPBridgeViewController, UNUserNotificationCenterDelegate {
    /// Capacitor's NotificationRouter, captured so push taps keep routing
    /// through the JS bridge (pushNotificationActionPerformed).
    private var capacitorNotificationDelegate: UNUserNotificationCenterDelegate?

    override open func capacitorDidLoad() {
        // Edge-swipe to navigate back, matching Mobile Safari — pairs with
        // the SPA's history-backed tab state.
        bridge?.webView?.allowsBackForwardNavigationGestures = true

        // Present notifications while the app is foregrounded. Capacitor's
        // router suppresses foreground presentation for notifications it
        // didn't schedule (its localNotificationHandler comes from the
        // LocalNotifications plugin, which we don't ship), so the reader
        // check's runner-scheduled notifications would be silent in-app.
        capacitorNotificationDelegate = UNUserNotificationCenter.current().delegate
        UNUserNotificationCenter.current().delegate = self
    }

    // MARK: - UNUserNotificationCenterDelegate

    public func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        // Push notifications keep Capacitor's config-driven presentation;
        // everything else (background runner) banners in-app.
        if notification.request.trigger?.isKind(of: UNPushNotificationTrigger.self) == true,
           let prev = capacitorNotificationDelegate,
           prev.responds(to: #selector(userNotificationCenter(_:willPresent:withCompletionHandler:))) {
            prev.userNotificationCenter?(
                center, willPresent: notification, withCompletionHandler: completionHandler
            )
        } else {
            completionHandler([.banner, .sound, .badge])
        }
    }

    public func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        // Runner-scheduled notifications carry routing info in cap_extra.
        // Stash it where @capacitor/preferences actually reads: this plugin
        // version (7.x) ignores the config `group` and always uses
        // UserDefaults.standard with a "CapacitorStorage." key prefix. The
        // notification delegate runs in the main app process (unlike the
        // share extension), so a plain standard write is visible to the SPA,
        // which consumes it on launch/foreground (cold-start + running taps).
        let userInfo = response.notification.request.content.userInfo
        if let extra = userInfo["cap_extra"] as? [String: Any],
           extra["route"] != nil {
            var payload = extra
            payload["at"] = Date().timeIntervalSince1970
            if let data = try? JSONSerialization.data(withJSONObject: payload),
               let json = String(data: data, encoding: .utf8) {
                UserDefaults.standard.set(json, forKey: "CapacitorStorage.pendingNotifTap")
            }
        }
        // Taps always forward: Capacitor's router fires the JS events and
        // no-ops safely for notifications it doesn't recognize.
        if let prev = capacitorNotificationDelegate,
           prev.responds(to: #selector(userNotificationCenter(_:didReceive:withCompletionHandler:))) {
            prev.userNotificationCenter?(
                center, didReceive: response, withCompletionHandler: completionHandler
            )
        } else {
            completionHandler()
        }
    }
}
