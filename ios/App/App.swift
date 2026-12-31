import SwiftUI
import UserNotifications

@main
struct StayDelusionalApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var delegate
    var body: some Scene {
        WindowGroup {
            WebHost().ignoresSafeArea().background(Color(red: 6 / 255, green: 6 / 255, blue: 7 / 255).ignoresSafeArea()).preferredColorScheme(.dark)
        }
    }
}

struct WebHost: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> WebController { WebController.shared }
    func updateUIViewController(_ c: WebController, context: Context) {}
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ app: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }
    // Portrait everywhere except Siege, which plays sideways
    static var sideways = false
    func application(_ app: UIApplication, supportedInterfaceOrientationsFor w: UIWindow?) -> UIInterfaceOrientationMask { Self.sideways ? .landscape : .portrait }
    static func turn(_ on: Bool) {
        guard on != sideways, let s = UIApplication.shared.connectedScenes.first as? UIWindowScene else { return }
        sideways = on
        s.windows.first?.rootViewController?.setNeedsUpdateOfSupportedInterfaceOrientations()
        s.requestGeometryUpdate(.iOS(interfaceOrientations: on ? .landscapeRight : .portrait)) { _ in }
    }
    // Tapping a reminder opens the zone it's about
    func userNotificationCenter(_ c: UNUserNotificationCenter, didReceive r: UNNotificationResponse) async {
        let zone = r.notification.request.content.userInfo["zone"] as? String ?? ""
        await MainActor.run { WebController.shared.open(zone: zone) }
    }
}
