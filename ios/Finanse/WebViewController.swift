import UIKit
import WebKit

/// Pokazuje index.html + app.js i daje im to, czego strona na iPhonie sama nie zrobi:
/// trwały zapis, wibrację, arkusz „Udostępnij”, gest wstecz i odbieranie plików CSV.
final class WebViewController: UIViewController {
    private var webView: WKWebView!
    private var store: Store?
    private var pageReady = false
    private var pendingFiles: [[String: String]] = []
    private let haptic = UIImpactFeedbackGenerator(style: .light)

    override func viewDidLoad() {
        super.viewDidLoad()
        let background = UIColor(named: "LaunchBackground")
        view.backgroundColor = background

        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: BundleSchemeHandler.scheme)
        config.userContentController.add(WeakMessageHandler(self), name: "finanse")

        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = background
        webView.scrollView.backgroundColor = background
        // marginesy na wycięcie i pasek dolny liczy CSS: env(safe-area-inset-*)
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        #if DEBUG
        if #available(iOS 16.4, *) { webView.isInspectable = true }
        #endif
        view.addSubview(webView)

        let back = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(edgeSwipe))
        back.edges = .left
        webView.addGestureRecognizer(back)
        webView.scrollView.panGestureRecognizer.require(toFail: back)

        loadPage()
    }

    private func loadPage() {
        pageReady = false
        do {
            let store = try self.store ?? Store()
            self.store = store
            let state = String(decoding: try JSONEncoder().encode(store.load()), as: UTF8.self)
            let scripts = webView.configuration.userContentController
            scripts.removeAllUserScripts()
            scripts.addUserScript(WKUserScript(source: "window.FHNative = { state: \(state) };",
                                               injectionTime: .atDocumentStart, forMainFrameOnly: true))
            webView.load(URLRequest(url: BundleSchemeHandler.start))
        } catch {
            let alert = UIAlertController(title: "Nie udało się odczytać danych",
                                          message: error.localizedDescription, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Spróbuj ponownie", style: .default) { [weak self] _ in self?.loadPage() })
            DispatchQueue.main.async { self.present(alert, animated: true) }
        }
    }

    @objc private func edgeSwipe(_ gesture: UIScreenEdgePanGestureRecognizer) {
        if gesture.state == .ended, gesture.translation(in: view).x > 60 {
            webView.evaluateJavaScript("popLayer()")
        }
    }

    // MARK: - Pliki CSV

    func open(_ urls: [URL]) {
        for url in urls where url.isFileURL {
            let scoped = url.startAccessingSecurityScopedResource()
            defer { if scoped { url.stopAccessingSecurityScopedResource() } }
            do {
                let data = try Data(contentsOf: url)
                pendingFiles.append(["name": url.lastPathComponent, "b64": data.base64EncodedString()])
            } catch {
                showError("Nie udało się otworzyć pliku", error)
            }
            // iOS zostawia w Documents/Inbox kopię historii konta: po wczytaniu niepotrzebna
            if url.deletingLastPathComponent().lastPathComponent == "Inbox" {
                try? FileManager.default.removeItem(at: url)
            }
        }
        deliverFiles()
    }

    private func deliverFiles() {
        guard pageReady, !pendingFiles.isEmpty else { return }
        let files = pendingFiles
        pendingFiles = []
        webView.callAsyncJavaScript("receiveFiles(files)", arguments: ["files": files], in: nil, in: .page) { [weak self] result in
            if case .failure(let error) = result { self?.showError("Nie udało się wczytać pliku", error) }
        }
    }

    // MARK: - Kopia zapasowa

    private func share(name: String, text: String) {
        let file = FileManager.default.temporaryDirectory.appendingPathComponent((name as NSString).lastPathComponent)
        do {
            try Data(text.utf8).write(to: file, options: .atomic)
        } catch {
            showError("Nie udało się przygotować kopii", error)
            return
        }
        let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        sheet.completionWithItemsHandler = { _, _, _, _ in try? FileManager.default.removeItem(at: file) }
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 0, height: 0)
        present(sheet, animated: true)
    }

    private func showError(_ title: String, _ error: Error) {
        guard viewIfLoaded?.window != nil, presentedViewController == nil else { return }
        let alert = UIAlertController(title: title, message: error.localizedDescription, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default))
        present(alert, animated: true)
    }
}

extension WebViewController: WKScriptMessageHandler {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "save":
            guard let json = body["json"] as? String else { return }
            do { try store?.save(json) } catch { showError("Nie udało się zapisać danych", error) }
        case "ready":
            pageReady = true
            deliverFiles()
        case "haptic":
            haptic.impactOccurred()
        case "share":
            if let name = body["name"] as? String, let text = body["text"] as? String { share(name: name, text: text) }
        default:
            break
        }
    }
}

extension WebViewController: WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.scheme == BundleSchemeHandler.scheme ? .allow : .cancel)
    }

    // iOS ubija proces strony, gdy brakuje pamięci: bez tego zostałby pusty ekran
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loadPage() }
}

/// WKUserContentController trzyma handler mocno, więc bez pośrednika powstałby cykl.
private final class WeakMessageHandler: NSObject, WKScriptMessageHandler {
    private weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(controller, didReceive: message)
    }
}
