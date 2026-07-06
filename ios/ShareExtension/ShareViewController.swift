import Social
import UIKit
import UniformTypeIdentifiers

/// Share-to-LifePress: grabs the shared URL/text, stashes it in the App
/// Group, and opens the main app with the composer pre-filled (the "fast
/// path" — no network from the extension, no token sharing needed yet).
///
/// Requires (Xcode → both targets → Signing & Capabilities):
///   App Group "group.me.lifepress.app" on App AND ShareExtension.
class ShareViewController: UIViewController {
    private let appGroup = "group.me.lifepress.app"
    private let scheme = "lifepress"

    override func viewDidLoad() {
        super.viewDidLoad()
        extractShared { [weak self] text, url in
            guard let self else { return }
            let defaults = UserDefaults(suiteName: self.appGroup)
            let payload: [String: Any] = [
                "text": text ?? "", "url": url ?? "", "at": Date().timeIntervalSince1970,
            ]
            if let data = try? JSONSerialization.data(withJSONObject: payload),
                let json = String(data: data, encoding: .utf8) {
                // JSON string: readable by @capacitor/preferences (group suite)
                defaults?.set(json, forKey: "pendingShare")
            }
            self.openMainApp()
            self.extensionContext?.completeRequest(returningItems: nil)
        }
    }

    private func extractShared(_ done: @escaping (String?, String?) -> Void) {
        guard
            let item = extensionContext?.inputItems.first as? NSExtensionItem,
            let attachments = item.attachments, !attachments.isEmpty
        else {
            done(nil, nil)
            return
        }
        var text: String?
        var url: String?
        let group = DispatchGroup()
        for provider in attachments {
            if provider.hasItemConformingToTypeIdentifier(UTType.url.identifier) {
                group.enter()
                provider.loadItem(forTypeIdentifier: UTType.url.identifier) { value, _ in
                    if let u = value as? URL { url = u.absoluteString }
                    group.leave()
                }
            } else if provider.hasItemConformingToTypeIdentifier(UTType.plainText.identifier) {
                group.enter()
                provider.loadItem(forTypeIdentifier: UTType.plainText.identifier) { value, _ in
                    if let s = value as? String { text = s }
                    group.leave()
                }
            }
        }
        group.notify(queue: .main) {
            done(text ?? item.attributedContentText?.string, url)
        }
    }

    /// Extensions can't call UIApplication.shared.open — walk the responder
    /// chain (the sanctioned workaround).
    private func openMainApp() {
        guard let appUrl = URL(string: "\(scheme)://share") else { return }
        var responder: UIResponder? = self
        while let r = responder {
            if let application = r as? UIApplication {
                application.open(appUrl, options: [:], completionHandler: nil)
                return
            }
            responder = r.next
        }
    }
}
