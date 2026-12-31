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
    // Tapping a reminder opens the zone it's about
    func userNotificationCenter(_ c: UNUserNotificationCenter, didReceive r: UNNotificationResponse) async {
        let zone = r.notification.request.content.userInfo["zone"] as? String ?? ""
        await MainActor.run { WebController.shared.open(zone: zone) }
    }
}
