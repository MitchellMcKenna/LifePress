import Capacitor
import UIKit
import UserNotifications

/// Subclass hook for iOS-native WebView behaviors Capacitor doesn't expose
/// via capacitor.config.ts (BOTM pattern).
class AppViewController: CAPBridgeViewController, UNUserNotificationCenterDelegate {
    /// Capacitor's NotificationRouter, captured so push taps keep routing
    /// through the JS bridge (pushNotificationActionPerformed).
    private var capacitorNotificationDelegate: UNUserNotificationCenterDelegate?

    /// Category carrying the reader item's long-press actions. Notifications
    /// opt in via `actionTypeId` in reader-check.js; AppDelegate registers the
    /// buttons themselves (the background-runner plugin never does).
    static let readerCategoryId = "reader-item"
    static let markReadActionId = "LIFEPRESS_MARK_READ"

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
        // "Mark as read" from the long-press actions. Handled natively so the
        // app never opens: the plugin's JS event forwards neither the action
        // identifier nor cap_extra, so this cannot live in the runner.
        if response.actionIdentifier == Self.markReadActionId {
            let extra = response.notification.request.content.userInfo["cap_extra"] as? [String: Any]
            markItemRead(extra?["itemId"], completionHandler: completionHandler)
            return
        }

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

    /// PATCH /api/v1/reader/<id> {"action":"read"} against the instance and
    /// bearer token the runner's syncAuth event stashed (CapacitorKV writes
    /// straight to UserDefaults.standard).
    private func markItemRead(_ rawId: Any?, completionHandler: @escaping () -> Void) {
        let itemId: String
        if let n = rawId as? Int {
            itemId = String(n)
        } else if let s = rawId as? String, !s.isEmpty {
            itemId = s
        } else {
            completionHandler()
            return
        }

        let defaults = UserDefaults.standard
        guard var instance = defaults.string(forKey: "instance"),
              let token = defaults.string(forKey: "token"),
              !instance.isEmpty, !token.isEmpty else {
            completionHandler()
            return
        }
        while instance.hasSuffix("/") { instance.removeLast() }
        guard let url = URL(string: "\(instance)/api/v1/reader/\(itemId)") else {
            completionHandler()
            return
        }

        var request = URLRequest(url: url)
        request.httpMethod = "PATCH"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        request.httpBody = Data(#"{"action":"read"}"#.utf8)

        // A notification-action launch is short-lived; hold the process open
        // for the round trip rather than losing the write.
        var assertion = UIBackgroundTaskIdentifier.invalid
        assertion = UIApplication.shared.beginBackgroundTask(withName: "lifepress.markRead") {
            if assertion != .invalid {
                UIApplication.shared.endBackgroundTask(assertion)
                assertion = .invalid
            }
        }
        URLSession.shared.dataTask(with: request) { _, _, _ in
            if assertion != .invalid {
                UIApplication.shared.endBackgroundTask(assertion)
                assertion = .invalid
            }
            completionHandler()
        }.resume()
    }
}
