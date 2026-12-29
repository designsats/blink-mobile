import { readFileSync } from "fs"
import { join } from "path"

// Pinned with a source-level assertion, like the other registrations here: rendering
// RootNavigator would mean mocking dozens of screens and providers.
describe("transaction history registration in root-navigator", () => {
  const navigatorSource = readFileSync(
    join(__dirname, "..", "..", "app", "navigation", "root-navigator.tsx"),
    "utf8",
  )

  const registration = (route: string) => {
    const routeIndex = navigatorSource.indexOf(`name="${route}"`)
    const nextRouteIndex = navigatorSource.indexOf('name="', routeIndex + 1)
    return navigatorSource.slice(routeIndex, nextRouteIndex)
  }

  it("registers the transactionHistory route", () => {
    expect(registration("transactionHistory")).toContain(
      "component={TransactionHistoryScreen}",
    )
  })

  /** On the native stack, "modal" is an iOS page sheet: it stops short of the top and
   *  draws a rounded edge over the black screen under it. The history covers the whole
   *  screen. */
  it("opens full screen on iOS, not as a page sheet", () => {
    expect(registration("transactionHistory")).toContain(
      'presentation: "fullScreenModal"',
    )
  })

  it("uses fade_from_bottom, which closes in 250ms on Android instead of slide_from_bottom's 400ms", () => {
    const options = registration("transactionHistory")

    expect(options).toContain('animation: "fade_from_bottom"')
    expect(options).not.toContain('animation: "slide_from_bottom"')
  })

  it("keeps the swipe disabled", () => {
    expect(registration("transactionHistory")).toContain("gestureEnabled: false")
  })
})
