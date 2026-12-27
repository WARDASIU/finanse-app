import XCTest

final class FinanseUITests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() { continueAfterFailure = false }

    private func text(_ part: String) -> XCUIElement {
        app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", part)).firstMatch
    }

    private func button(_ part: String) -> XCUIElement {
        app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS %@", part)).firstMatch
    }

    private func screenshot(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    /// Wpis dodany przyciskiem + przeżywa zamknięcie aplikacji.
    func testManualEntrySurvivesRelaunch() {
        app.launchArguments = ["-resetData"]
        app.launch()
        XCTAssertTrue(text("Na co idą Twoje pieniądze").waitForExistence(timeout: 60))
        screenshot("1-powitanie")

        button("Dodaj wydatek lub wpływ").tap()
        let field = app.webViews.textFields.firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 10))
        // bez stukania w pole: ma dostać fokus samo
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 10))
        field.typeText("pizza 64")
        screenshot("2-dodawanie")
        field.typeText("\n")
        XCTAssertTrue(text("Dodane").waitForExistence(timeout: 10))

        app.terminate()
        app.launchArguments = []
        app.launch()
        XCTAssertTrue(button("Transakcje").waitForExistence(timeout: 60))
        button("Transakcje").tap()
        XCTAssertTrue(button("Pizza").waitForExistence(timeout: 10))
        screenshot("3-po-ponownym-uruchomieniu")
    }

    /// CSV otwarty z zewnątrz trafia do przeglądu, a kopia zapasowa otwiera arkusz „Udostępnij”.
    func testOpensCSVAndSharesBackup() throws {
        let csv = try XCTUnwrap(Bundle(for: Self.self).path(forResource: "przyklad", ofType: "csv"))
        app.launchArguments = ["-resetData"]
        app.launchEnvironment["FINANSE_OPEN_FILE"] = csv
        app.launch()
        XCTAssertTrue(button("Spożywcze").waitForExistence(timeout: 60))
        XCTAssertTrue(button("Paliwo").exists)
        screenshot("4-przeglad")

        button("Dane").tap()
        let export = button("Zapisz kopię zapasową")
        XCTAssertTrue(export.waitForExistence(timeout: 10))
        screenshot("5-dane")
        export.tap()
        XCTAssertTrue(app.otherElements["ActivityListView"].waitForExistence(timeout: 20))
        screenshot("6-udostepnianie")
    }
}
