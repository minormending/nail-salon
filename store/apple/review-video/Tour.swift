import XCTest

/// Plays Paisley for the App Review video. The helpers (tap, find, rest, items) are in appstore-publish/review-video/Kit.swift.
final class Tour: Kit {
  /// A finger on the screen; `x` and `y` are parts of its width and height.
  private func at(_ x: Double, _ y: Double, after: Double = 1.6) { app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap(); rest(after) }
  private func draw(_ x: Double, _ y: Double, to x2: Double, _ y2: Double) {
    app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: x2, dy: y2)), withVelocity: 260, thenHoldForDuration: 0.05)
    rest(0.9)
  }
  /// The grown-up question: "What is six times seven?"
  private func answer(right: Bool, after: Double = 2.5) {
    let n = ["six": 6, "seven": 7, "eight": 8, "nine": 9], all = items()
    let f = (all.first { $0.label.hasPrefix("What is") }?.label ?? "").lowercased().trimmingCharacters(in: .punctuationCharacters).split(separator: " ").compactMap { n[String($0)] }
    guard f.count == 2 else { say("MISSING question; have \(all.map { $0.label })"); return }
    let want = String(f[0] * f[1])
    if right { tap(want, after: after) } else if let w = all.first(where: { Int($0.label) != nil && $0.label != want }) { tap(w.label, after: after) }
  }
  /// The iOS question about notifications belongs to the system, not to the app.
  private func allow() {
    let b = XCUIApplication(bundleIdentifier: "com.apple.springboard").buttons["Allow"]
    if b.waitForExistence(timeout: 4) { rest(1); b.tap(); say("allowed notifications"); rest(1.5) } else { say("no notification question") }
  }
  func testTour() throws {
    start(after: 4); look()
    // The Salon: a polish for every nail, then one nail close up with a pattern and a sticker.
    tap("The Salon", after: 2.5)
    tap("Skin colour", after: 1.5); look()
    tap("Medium", after: 2)
    tap("Mint", after: 3); look()
    at(0.27, 0.40, after: 3); look()
    tap("Choose pattern", after: 1.5); tap("Dots", after: 2.5); tap("Stripes", after: 2.5)
    tap("Next nail", after: 2); tap("Marigold", after: 2.5)
    tap("Choose stickers", after: 1.5); tap("Star", after: 1.2); at(0.5, 0.45, after: 3)
    tap("Show the whole hand", after: 2.5); look()
    // Henna in the Salon, then the days go by.
    tap("Henna", after: 2.5); look()
    for _ in 0..<3 { if let b = items().first(where: { $0.button && $0.label.hasPrefix("Ink ") }) { tap(b.label, after: 3.5) } }
    look()
    tap("Let it dry", after: 2); allow(); rest(1.5); look()
    for stage in ["Orange", "Red", "Deepest"] { tap(stage, after: 2) }
    // A picture: a grown-up answers before it can leave the phone.
    tap("Save a picture", after: 2.5); tap("Save to My hands", after: 3); look()
    tap("Send", after: 2.5); look()
    answer(right: false, after: 2.5); answer(right: true, after: 5); look()
    tap("dismiss popup", after: 2); tap("Back", after: 2); look()
    for _ in 0..<4 { if has("The Studio. ") { break }; if !tap("Back", wait: 1, after: 2) { break } }
    studio()
  }
  func testStudio() throws { start(after: 4); studio() }
  private func studio() {
    tap("The Studio", after: 3); look()
    draw(0.22, 0.62, to: 0.40, 0.55); draw(0.40, 0.55, to: 0.34, 0.66); draw(0.28, 0.66, to: 0.28, 0.58)
    tap("Mirror", after: 1.5); draw(0.24, 0.50, to: 0.24, 0.42)
    tap("Stamp", after: 2); at(0.32, 0.60, after: 2.5); look()
    at(0.70, 0.24, after: 2.5); at(0.70, 0.52, after: 2) // the switch, then a stamp on the hand that is now in front
    at(0.14, 0.52, after: 2.5); tap("Undo", after: 1.5) // the waiting hand itself also switches
    tap("Back", after: 2.5)
    tap("My hands", after: 3); look(); tap("Back to home", after: 2.5)
    tap("For grown-ups", after: 2.5); answer(right: true, after: 3); look()
    app.swipeUp(); rest(3)
  }
}
