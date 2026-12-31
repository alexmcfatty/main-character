import UIKit
import WebKit
import UserNotifications

/// What the pages can ask the phone to do. native.js and voice.js send {m: name, a: arguments}; the answer goes back as a promise.
final class Bridge: NSObject, WKScriptMessageHandlerWithReply {
    weak var web: WKWebView?
    private let health = Health()
    private lazy var tap = UIImpactFeedbackGenerator(style: .medium)
    static let functions = "https://dfqnzshyxxysrmofgsfq.supabase.co/functions/v1/"

    func userContentController(_ c: WKUserContentController, didReceive msg: WKScriptMessage, replyHandler reply: @escaping (Any?, String?) -> Void) {
        guard msg.frameInfo.securityOrigin.`protocol` == "sdapp", let b = msg.body as? [String: Any], let m = b["m"] as? String else { return reply(nil, "Not allowed") }
        let a = b["a"] as? [String: Any] ?? [:]
        switch m {
        case "notif": Task { reply(await Nudges.run(a["k"] as? String ?? "status"), nil) }
        case "plan": Task { await Nudges.plan(a["list"] as? [[String: Any]] ?? []); reply(true, nil) }
        case "settings": if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }; reply(true, nil)
        case "buzz": tap.impactOccurred(); reply(true, nil)
        case "turn": AppDelegate.turn(a["on"] as? Bool ?? false); reply(true, nil)
        case "healthAsk": Task { reply(await health.ask(), nil) }
        case "health": Task { do { reply(try await health.read(days: min(120, max(1, a["days"] as? Int ?? 7))), nil) } catch { reply(nil, error.localizedDescription) } }
        case "call": Task { await call(a, reply) }
        case "hear": Voice.shared.start(id: a["id"] as? Int ?? 0, lang: a["lang"] as? String ?? "en-AU", alternatives: a["max"] as? Int ?? 1, single: !(a["continuous"] as? Bool ?? false)) { [weak web] js in
            web?.evaluateJavaScript(js, in: msg.frameInfo, in: .page, completionHandler: nil) }; reply(true, nil)
        case "hearStop": Voice.shared.stop(id: a["id"] as? Int ?? 0, drop: a["drop"] as? Bool ?? false); reply(true, nil)
        default: reply(nil, "Unknown request")
        }
    }

    // The server functions only answer the website's address, so the app makes those calls itself. Nothing else can be reached this way.
    private func call(_ a: [String: Any], _ reply: @escaping (Any?, String?) -> Void) async {
        guard let s = a["url"] as? String, s.hasPrefix(Self.functions), let u = URL(string: s) else { return reply(nil, "Not allowed") }
        var r = URLRequest(url: u)
        r.httpMethod = a["method"] as? String ?? "POST"
        r.httpBody = (a["body"] as? String)?.data(using: .utf8)
        r.timeoutInterval = 30
        for (k, v) in a["headers"] as? [String: String] ?? [:] where ["authorization", "apikey", "content-type"].contains(k.lowercased()) { r.setValue(v, forHTTPHeaderField: k) }
        do {
            let (d, res) = try await URLSession.shared.data(for: r)
            reply(["status": (res as? HTTPURLResponse)?.statusCode ?? 0, "body": String(decoding: d, as: UTF8.self)], nil)
        } catch { reply(nil, "Load failed") }
    }
}

/// Reminders, set on the phone itself: no server and no push certificate.
enum Nudges {
    static let centre = UNUserNotificationCenter.current()
    static func run(_ k: String) async -> Any {
        if k == "ask" { _ = try? await centre.requestAuthorization(options: [.alert, .sound, .badge]) }
        if k == "test" {
            let c = UNMutableNotificationContent(); c.title = "Stay Delusional"; c.body = "Reminders work."; c.sound = .default
            return (try? await centre.add(UNNotificationRequest(identifier: "test", content: c, trigger: UNTimeIntervalNotificationTrigger(timeInterval: 3, repeats: false)))) != nil
        }
        switch await centre.notificationSettings().authorizationStatus {
        case .authorized, .provisional, .ephemeral: return "on"
        case .denied: return "denied"
        default: return "ask"
        }
    }
    static func plan(_ list: [[String: Any]]) async {
        let old = await centre.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix("n-") }
        centre.removePendingNotificationRequests(withIdentifiers: old)
        for x in list.prefix(60) {        // iOS keeps 64 at most
            guard let id = x["id"] as? String, let at = x["at"] as? Double, at / 1000 > Date().timeIntervalSince1970 + 30 else { continue }
            let c = UNMutableNotificationContent()
            c.title = x["title"] as? String ?? ""; c.body = x["body"] as? String ?? ""; c.sound = .default
            c.userInfo = ["zone": x["zone"] as? String ?? "hq"]
            let when = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: Date(timeIntervalSince1970: at / 1000))
            try? await centre.add(UNNotificationRequest(identifier: "n-" + id, content: c, trigger: UNCalendarNotificationTrigger(dateMatching: when, repeats: false)))
        }
    }
}
