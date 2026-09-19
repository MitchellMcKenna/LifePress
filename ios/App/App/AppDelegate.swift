import UIKit
import Capacitor
import CapacitorBackgroundRunner
import UserNotifications

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Background Runner: registers the BGTask launch handler, which Apple
        // requires before launch finishes. Without these two lines the plugin
        // still SUBMITS refresh-task requests on backgrounding (so everything
        // looks configured, and the foreground dispatchEvent diagnostics all
        // pass, because they execute the runner directly and never touch
        // BGTaskScheduler) — but iOS has no handler to launch, so background
        // checks never ran. That was the entire bug: reader-check.js, the
        // Info.plist identifiers, KV sync and permissions were all correct.
        BackgroundRunnerPlugin.registerBackgroundTask()
        BackgroundRunnerPlugin.handleApplicationDidFinishLaunching(launchOptions: launchOptions)

        // Long-press actions for reader notifications. Registered here, not in
        // capacitorDidLoad, so they exist before any notification is delivered
        // on a background launch. No .foreground option: tapping "Mark as read"
        // must not open the app, which is the whole point of the button.
        let markRead = UNNotificationAction(
            identifier: AppViewController.markReadActionId,
            title: "Mark as read",
            options: []
        )
        UNUserNotificationCenter.current().setNotificationCategories([
            UNNotificationCategory(
                identifier: AppViewController.readerCategoryId,
                actions: [markRead],
                intentIdentifiers: [],
                options: []
            )
        ])
        return true
    }

    func application(_ application: UIApplication, configurationForConnecting connectingSceneSession: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        return UISceneConfiguration(name: "Default Configuration", sessionRole: connectingSceneSession.role)
    }

}

// SDK 27 requires UIScene lifecycle adoption or the app crashes on launch
// (EXC_BREAKPOINT, no-scene-lifecycle runtime issue). URL opens and Universal
// Links move here from AppDelegate; each is forwarded to ApplicationDelegateProxy
// so Capacitor's App plugin still sees them. didFinishLaunching (Background
// Runner registration) stays on AppDelegate.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {

    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        // Cold launch via custom scheme or Universal Link.
        if let url = connectionOptions.urlContexts.first?.url {
            ApplicationDelegateProxy.shared.application(UIApplication.shared, open: url, options: [:])
        }
        for activity in connectionOptions.userActivities {
            ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: activity) { _ in }
        }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        guard let url = URLContexts.first?.url else { return }
        ApplicationDelegateProxy.shared.application(UIApplication.shared, open: url, options: [:])
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: userActivity) { _ in }
    }

}
