import React from "react"
import { Linking } from "react-native"
import { fireEvent, render } from "@testing-library/react-native"
import { ThemeProvider } from "@rn-vui/themed"

import theme from "@app/rne-theme/theme"
import { JoinCommunitySetting } from "@app/screens/settings-screen/settings/community-join"

jest.mock("@app/i18n/i18n-react", () => ({
  useI18nContext: () => ({
    LL: {
      support: {
        joinTheCommunity: () => "Join the Community",
        telegram: () => "Telegram",
      },
      SettingsScreen: {
        twitter: () => "Twitter",
      },
    },
  }),
}))

const renderRow = () =>
  render(
    <ThemeProvider theme={theme}>
      <JoinCommunitySetting />
    </ThemeProvider>,
  )

describe("JoinCommunitySetting", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(Linking, "openURL").mockResolvedValue(true)
  })

  it("opens its rows in place instead of leaving the screen", () => {
    const { getByLabelText } = renderRow()
    const toggle = getByLabelText("Join the Community")

    expect(toggle.props.accessibilityState).toEqual(
      expect.objectContaining({ expanded: false }),
    )

    fireEvent.press(toggle)

    expect(getByLabelText("Join the Community").props.accessibilityState).toEqual(
      expect.objectContaining({ expanded: true }),
    )
    expect(Linking.openURL).not.toHaveBeenCalled()
  })

  it("opens the Telegram community from its row", () => {
    const { getByLabelText, getByText } = renderRow()

    fireEvent.press(getByLabelText("Join the Community"))
    fireEvent.press(getByText("Telegram"))

    expect(Linking.openURL).toHaveBeenCalledWith("https://t.me/blinkbtc")
  })

  it("opens the X account from its row", () => {
    const { getByLabelText, getByText } = renderRow()

    fireEvent.press(getByLabelText("Join the Community"))
    fireEvent.press(getByText("Twitter"))

    expect(Linking.openURL).toHaveBeenCalledWith("https://x.com/blinkbtc")
  })
})
