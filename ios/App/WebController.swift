import UIKit
import WebKit
import SafariServices
import AuthenticationServices
import UniformTypeIdentifiers

// The app's screens are web pages kept inside the app (the "www" folder), served from sdapp://app/ so they share one store.
// Nothing here is downloaded code: only data (and fonts) comes over the network.
final class WebController: UIViewController, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate, ASWebAuthenticationPresentationContextProviding {
    static let shared = WebController()
    static let home = URL(string: "sdapp://app/index.html")!
    static let callback = "staydelusional"          // Strava comes back to staydelusional://alexmcfatty.github.io/strava
    private(set) var web: WKWebView!
    private let bridge = Bridge()
    private var session: ASWebAuthenticationSession?
    private var pendingZone = "", saved: [WKDownload: URL] = [:]

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func loadView() {
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Pages(), forURLScheme: "sdapp")
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        c.userContentController.addScriptMessageHandler(bridge, contentWorld: .page, name: "sd")
        // the microphone stand-in goes into every page, because each zone and the languages page is a frame of its own
        if let u = Bundle.main.url(forResource: "voice", withExtension: "js", subdirectory: "www"), let js = try? String(contentsOf: u, encoding: .utf8) {
            c.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: false))
        }
        web = WKWebView(frame: .zero, configuration: c)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 6 / 255, green: 6 / 255, blue: 7 / 255, alpha: 1)
        web.scrollView.backgroundColor = web.backgroundColor
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.allowsLinkPreview = false
        #if DEBUG
        web.isInspectable = true
        #endif
        bridge.web = web
        view = web
    }
    override func viewDidLoad() { super.viewDidLoad(); web.load(URLRequest(url: Self.home)) }

    func open(zone: String) {
        guard ["hq", "forge", "lab", "dojo", "vault", "sanctum", "engine"].contains(zone) else { return }
        guard web != nil, !web.isLoading else { pendingZone = zone; return }
        web.evaluateJavaScript("location.hash='#\(zone)'")
    }

    // MARK: where links go
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, preferences p: WKWebpagePreferences, decisionHandler: @escaping (WKNavigationActionPolicy, WKWebpagePreferences) -> Void) {
        guard let u = a.request.url, let s = u.scheme?.lowercased() else { return decisionHandler(.cancel, p) }
        if a.shouldPerformDownload { return decisionHandler(.download, p) }
        if ["sdapp", "about", "blob", "data"].contains(s) { return decisionHandler(.allow, p) }
        if a.targetFrame?.isMainFrame == false { return decisionHandler(s == "https" ? .allow : .cancel, p) }   // something shown inside a page
        decisionHandler(.cancel, p); outside(u)
    }
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url { if u.scheme == "sdapp" { w.load(a.request) } else { outside(u) } }
        return nil
    }
    private func outside(_ u: URL) {
        if u.host?.hasSuffix("strava.com") == true, u.path.contains("/oauth/") { return strava(u) }
        if u.scheme == "https" || u.scheme == "http" { present(SFSafariViewController(url: u), animated: true) } else if ["mailto", "tel", "sms"].contains(u.scheme ?? "") { UIApplication.shared.open(u) }
    }
    private func strava(_ u: URL) {
        let s = ASWebAuthenticationSession(url: u, callbackURLScheme: Self.callback) { [weak self] back, _ in
            guard let self, let back, let q = URLComponents(url: back, resolvingAgainstBaseURL: false)?.percentEncodedQuery else { return }
            var c = URLComponents(url: Self.home, resolvingAgainstBaseURL: false)!
            c.percentEncodedQuery = q
            self.web.load(URLRequest(url: c.url!))
        }
        s.presentationContextProvider = self
        session = s
        s.start()
    }
    func presentationAnchor(for s: ASWebAuthenticationSession) -> ASPresentationAnchor { view.window ?? ASPresentationAnchor() }

    // iOS stops a page that uses too much memory. Start it again instead of leaving a blank screen
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { Voice.shared.stopAll(); w.load(URLRequest(url: Self.home)) }
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
        if !pendingZone.isEmpty { let z = pendingZone; pendingZone = ""; open(zone: z) }
        #if DEBUG
        if let js = ProcessInfo.processInfo.environment["SD_JS"] { w.evaluateJavaScript(js) }     // the store screenshots open each screen this way
        #endif
    }

    // MARK: saving a backup or a picture
    func webView(_ w: WKWebView, navigationAction: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func webView(_ w: WKWebView, navigationResponse: WKNavigationResponse, didBecome d: WKDownload) { d.delegate = self }
    func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename n: String, completionHandler: @escaping (URL?) -> Void) {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let f = dir.appendingPathComponent((n as NSString).lastPathComponent)
        saved[d] = f
        completionHandler(f)
    }
    func downloadDidFinish(_ d: WKDownload) {
        guard let f = saved.removeValue(forKey: d) else { return }
        let s = UIActivityViewController(activityItems: [f], applicationActivities: nil)
        s.popoverPresentationController?.sourceView = view
        s.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY - 40, width: 1, height: 1)
        present(s, animated: true)
    }
    func download(_ d: WKDownload, didFailWithError e: Error, resumeData: Data?) { saved[d] = nil }

    // MARK: pop-ups and permissions
    private func ask(_ m: String, _ buttons: [(String, UIAlertAction.Style, () -> Void)], field: ((UITextField) -> Void)? = nil, cancelled: @escaping () -> Void) {
        guard presentedViewController == nil else { return cancelled() }
        let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
        if let field { a.addTextField(configurationHandler: field) }
        buttons.forEach { b in a.addAction(UIAlertAction(title: b.0, style: b.1) { _ in b.2() }) }
        present(a, animated: true)
    }
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping () -> Void) {
        ask(m, [("OK", .default, done)], cancelled: done)
    }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping (Bool) -> Void) {
        ask(m, [("Cancel", .cancel, { done(false) }), ("OK", .default, { done(true) })], cancelled: { done(false) })
    }
    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt m: String, defaultText t: String?, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping (String?) -> Void) {
        var box: UITextField?
        ask(m, [("Cancel", .cancel, { done(nil) }), ("OK", .default, { done(box?.text) })], field: { $0.text = t; box = $0 }, cancelled: { done(nil) })
    }
    // our own pages may use the camera; iOS still asks the person the first time
    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler d: @escaping (WKPermissionDecision) -> Void) {
        d(o.`protocol` == "sdapp" ? .grant : .deny)
    }
}

/// Serves the files in the app's www folder.
final class Pages: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.resourceURL!.appendingPathComponent("www", isDirectory: true).standardizedFileURL
    private var live = Set<ObjectIdentifier>()
    static func type(_ ext: String) -> String {
        switch ext.lowercased() {
        case "html": return "text/html; charset=utf-8"
        case "js": return "text/javascript; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "pack": return "application/octet-stream"
        default: return UTType(filenameExtension: ext)?.preferredMIMEType ?? "application/octet-stream"
        }
    }
    func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
        let key = ObjectIdentifier(t); live.insert(key)
        guard let u = t.request.url else { return }
        var path = u.path.isEmpty || u.path == "/" ? "index.html" : String(u.path.dropFirst())
        if path.hasSuffix("/") { path += "index.html" }
        let f = root.appendingPathComponent(path).standardizedFileURL
        let inside = f.path.hasPrefix(root.path + "/")
        DispatchQueue.global(qos: .userInitiated).async {
            let d = inside ? try? Data(contentsOf: f, options: .mappedIfSafe) : nil
            DispatchQueue.main.async {
                guard self.live.remove(key) != nil else { return }        // the page moved on
                let r = HTTPURLResponse(url: u, statusCode: d == nil ? 404 : 200, httpVersion: "HTTP/1.1",
                                        headerFields: ["Content-Type": Self.type(f.pathExtension), "Content-Length": "\(d?.count ?? 0)", "Cache-Control": "no-cache"])!
                t.didReceive(r); t.didReceive(d ?? Data()); t.didFinish()
            }
        }
    }
    func webView(_ w: WKWebView, stop t: WKURLSchemeTask) { live.remove(ObjectIdentifier(t)) }
}
