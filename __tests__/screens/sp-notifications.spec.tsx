import React from "react"
import { fireEvent, render, screen } from "@testing-library/react-native"

import { loadLocale } from "@app/i18n/i18n-util.sync"
import { i18nObject } from "@app/i18n/i18n-util"
import { NotificationSetting } from "@app/screens/settings-screen/settings/sp-notifications"

import { ContextForScreen } from "./helper"

jest.mock("@app/hooks/use-app-config", () => ({
  useAppConfig: () => ({
    appConfig: {
      galoyInstance: { lnAddressHostname: "blink.sv", name: "Blink" },
    },
  }),
}))

const mockNavigate = jest.fn()
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}))

describe("NotificationSetting", () => {
  let LL: ReturnType<typeof i18nObject>

  beforeEach(() => {
    jest.clearAllMocks()
    loadLocale("en")
    LL = i18nObject("en")
  })

  it("is titled Notifications, with no status suffix", () => {
    render(
      <ContextForScreen>
        <NotificationSetting />
      </ContextForScreen>,
    )

    expect(screen.getByText(LL.common.notifications())).toBeTruthy()
  })

  it("navigates to notificationSettingsScreen on press", () => {
    render(
      <ContextForScreen>
        <NotificationSetting />
      </ContextForScreen>,
    )

    fireEvent.press(screen.getByText(LL.common.notifications()))

    expect(mockNavigate).toHaveBeenCalledWith("notificationSettingsScreen")
  })
})
