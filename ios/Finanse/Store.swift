import Foundation

/// Stan aplikacji (ten sam JSON, który w przeglądarce leży w localStorage) w pliku w piaskownicy aplikacji.
struct Store {
    private let file: URL

    init() throws {
        let dir = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                              appropriateFor: nil, create: true)
        file = dir.appendingPathComponent("finanse.json")
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("-resetData") { try? FileManager.default.removeItem(at: file) }
        #endif
    }

    /// nil tylko przy pierwszym uruchomieniu. Nieczytelny plik to błąd, a nie pusty stan:
    /// inaczej następny zapis skasowałby dane.
    func load() throws -> String? {
        guard FileManager.default.fileExists(atPath: file.path) else { return nil }
        return try String(contentsOf: file, encoding: .utf8)
    }

    func save(_ json: String) throws {
        try Data(json.utf8).write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }
}
