import Capacitor

/// Subclass hook for iOS-native WebView behaviors Capacitor doesn't expose
/// via capacitor.config.ts (BOTM pattern).
class AppViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        // Edge-swipe to navigate back, matching Mobile Safari — pairs with
        // the SPA's history-backed tab state.
        bridge?.webView?.allowsBackForwardNavigationGestures = true
    }
}
