import SwiftUI
import WebKit
import Capacitor

/// Passes every navigation callback to Capacitor, except page loads that were only cut short
/// (a new tap, a link opened outside the app). Those are not "offline", so they must not show the offline page.
final class ShopeizNavFilter: NSObject, WKNavigationDelegate {
    private weak var inner: (NSObject & WKNavigationDelegate)?
    init(_ inner: NSObject & WKNavigationDelegate) { self.inner = inner }

    override func responds(to aSelector: Selector!) -> Bool {
        super.responds(to: aSelector) || (inner?.responds(to: aSelector) ?? false)
    }
    override func forwardingTarget(for aSelector: Selector!) -> Any? { inner }

    static func onlyInterrupted(_ error: Error) -> Bool {
        let e = error as NSError
        if e.domain == NSURLErrorDomain && e.code == NSURLErrorCancelled { return true }
        if e.domain == "WebKitErrorDomain" && (e.code == 101 || e.code == 102 || e.code == 204) { return true }
        return false
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if Self.onlyInterrupted(error) { return }
        inner?.webView?(webView, didFailProvisionalNavigation: navigation, withError: error)
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if Self.onlyInterrupted(error) { return }
        inner?.webView?(webView, didFail: navigation, withError: error)
    }
}

/// Shopeiz bridge: swipe from the screen edge to go back, and the navigation filter above.
final class ShopeizBridgeViewController: CAPBridgeViewController {
    private var navFilter: ShopeizNavFilter?
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        guard let web = webView else { return }
        web.allowsBackForwardNavigationGestures = true
        web.scrollView.bounces = true
        if let inner = web.navigationDelegate as? (NSObject & WKNavigationDelegate) {
            let f = ShopeizNavFilter(inner)
            navFilter = f
            web.navigationDelegate = f
        }
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        ShopeizBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
