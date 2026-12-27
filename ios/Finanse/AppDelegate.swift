import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication,
                     configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: nil, sessionRole: session.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private let web = WebViewController()

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = web
        window.makeKeyAndVisible()
        self.window = window

        web.open(options.urlContexts.map(\.url))
        #if DEBUG
        // test UI podaje plik tą drogą, bo nie może stuknąć „Udostępnij” w innej aplikacji
        if let path = ProcessInfo.processInfo.environment["FINANSE_OPEN_FILE"] {
            web.open([URL(fileURLWithPath: path)])
        }
        #endif
    }

    // CSV z Plików albo z Safari: Udostępnij → Finanse
    func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
        web.open(contexts.map(\.url))
    }
}
