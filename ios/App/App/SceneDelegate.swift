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

// Respect Dynamic Type without changing WKWebView's layout viewport.
// Native pageZoom enlarged the entire fixed navigation offscreen on iOS 17.2.
// The web layer now enlarges text and reflows controls independently.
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

    private var preferredTextScale: CGFloat {
        let scale = UIFontMetrics(forTextStyle: .body)
            .scaledValue(for: 1, compatibleWith: traitCollection)
        return min(2.0, max(1.0, scale))
    }

    private var contentSizeScript: String {
        """
        document.documentElement?.style.setProperty('--ios-text-scale', '\(preferredTextScale)');
        document.documentElement?.toggleAttribute('data-ios-large-text', \(preferredTextScale > 1.01));
        """
    }

    private func applyPreferredContentSize() {
        // Keep the layout viewport at native scale so fixed navigation fits.
        // User pinch zoom remains available independently.
        webView?.pageZoom = 1
        webView?.evaluateJavaScript(contentSizeScript, completionHandler: nil)
    }
}
