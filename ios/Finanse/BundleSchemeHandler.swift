import WebKit

/// Podaje pliki strony z paczki aplikacji pod stałym adresem finanse://app/, bez sieci i bez serwera.
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    static let scheme = "finanse"
    static let start = URL(string: "finanse://app/index.html")!

    private let types = ["index.html": "text/html; charset=utf-8", "app.js": "text/javascript; charset=utf-8"]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url,
              let type = types[url.lastPathComponent],
              let file = Bundle.main.url(forResource: url.lastPathComponent, withExtension: nil),
              let data = try? Data(contentsOf: file),
              let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                             headerFields: ["Content-Type": type, "Content-Length": "\(data.count)"])
        else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
