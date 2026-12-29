import UIKit
import Capacitor
import WebKit

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = CoreBridgeViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

// WKWebView does not automatically resize fixed-pixel web fonts when the
// user's Dynamic Type preference changes. pageZoom reflows the responsive app
// layout while preserving the user's ability to pinch-zoom.
final class CoreBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        applyPreferredContentSize()
        // The initial document needs the attribute even before React loads.
        let script = WKUserScript(
            source: contentSizeScript,
            injectionTime: .atDocumentEnd,
            forMainFrameOnly: true
        )
        webView?.configuration.userContentController.addUserScript(script)
    }

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        applyPreferredContentSize()
    }

    override func traitCollectionDidChange(_ previousTraitCollection: UITraitCollection?) {
        super.traitCollectionDidChange(previousTraitCollection)
        if previousTraitCollection?.preferredContentSizeCategory != traitCollection.preferredContentSizeCategory {
            applyPreferredContentSize()
        }
    }

    private var preferredPageScale: CGFloat {
        let scale = UIFontMetrics(forTextStyle: .body)
            .scaledValue(for: 1, compatibleWith: traitCollection)
        return min(2.0, max(1.0, scale))
    }

    private var contentSizeScript: String {
        "document.documentElement?.toggleAttribute('data-ios-large-text', \(preferredPageScale >= 1.3));"
    }

    private func applyPreferredContentSize() {
        // At the largest accessibility sizes, retain a usable 2x page scale.
        // User zoom is not disabled, and horizontal data tables remain scrollable.
        webView?.pageZoom = preferredPageScale
        webView?.evaluateJavaScript(contentSizeScript, completionHandler: nil)
    }
}
