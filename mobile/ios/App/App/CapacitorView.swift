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
    private var retries = 0
    private static let startURL = URL(string: "https://shopeiz.com/?app=1")!

    /// Sends the error code to Shopeiz analytics (event "app_error") so the cause can be seen in the admin data.
    static func report(_ error: Error, url: URL?, stage: String) {
        let e = error as NSError
        guard let api = URL(string: "\(SUPA_URL)/rest/v1/rpc/sz_track") else { return }
        var r = URLRequest(url: api); r.httpMethod = "POST"
        r.setValue("application/json", forHTTPHeaderField: "Content-Type")
        r.setValue(SUPA_KEY, forHTTPHeaderField: "apikey"); r.setValue("Bearer \(SUPA_KEY)", forHTTPHeaderField: "Authorization")
        let meta: [String: Any] = ["domain": e.domain, "code": e.code, "msg": String(e.localizedDescription.prefix(200)), "url": url?.absoluteString ?? "", "stage": stage,
                                   "ver": (Bundle.main.infoDictionary?["CFBundleVersion"] as? String) ?? ""]
        let body: [String: Any] = ["p": ["sid": "ios-app", "ev": "app_error", "path": url?.path ?? "", "app": "1", "os": "iOS", "dev": "mobile", "meta": meta]]
        r.httpBody = try? JSONSerialization.data(withJSONObject: body)
        URLSession.shared.dataTask(with: r).resume()
    }

    private func handle(_ webView: WKWebView, _ error: Error, stage: String, forward: () -> Void) {
        if Self.onlyInterrupted(error) { return }
        Self.report(error, url: webView.url ?? (error as NSError).userInfo[NSURLErrorFailingURLErrorKey] as? URL, stage: stage)
        // A real failure: try again quietly (twice) before showing the offline page.
        if retries < 2 {
            retries += 1
            let target = ((error as NSError).userInfo[NSURLErrorFailingURLErrorKey] as? URL).flatMap { $0.host == "shopeiz.com" ? $0 : nil } ?? Self.startURL
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { webView.load(URLRequest(url: target)) }
            return
        }
        retries = 0
        forward()
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        retries = 0
        inner?.webView?(webView, didFinish: navigation)
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        handle(webView, error, stage: "provisional") { inner?.webView?(webView, didFailProvisionalNavigation: navigation, withError: error) }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        handle(webView, error, stage: "load") { inner?.webView?(webView, didFail: navigation, withError: error) }
    }
    /// If iOS kills the web page in the background, reload instead of leaving a blank or error screen.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.load(URLRequest(url: webView.url ?? Self.startURL))
    }
}

private let SUPA_URL = "https://scgklhbkoezjecumzkgz.supabase.co"
// Public (publishable) Supabase key, the same one the website uses; row-level security decides what it can do.
private let SUPA_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNjZ2tsaGJrb2V6amVjdW16a2d6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MDgwMDksImV4cCI6MjExMTE4NDAwOX0.hTE0e64E3us24mNVOnpaV-NPaZ6Z4AqOLmW-qnIDtmY"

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
