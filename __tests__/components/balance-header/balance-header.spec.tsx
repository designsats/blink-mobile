import React from "react"
import { render, within } from "@testing-library/react-native"
import { ThemeProvider } from "@rn-vui/themed"

import theme from "@app/rne-theme/theme"

import { BalanceHeader } from "@app/components/balance-header/balance-header"

const mockToggleHideAmount = jest.fn()
let mockHideAmount = false

jest.mock("@app/graphql/hide-amount-context", () => ({
  useHideAmount: () => ({
    hideAmount: mockHideAmount,
    toggleHideAmount: mockToggleHideAmount,
  }),
}))

const renderHeader = (props: Partial<React.ComponentProps<typeof BalanceHeader>> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <BalanceHeader loading={false} formattedBalance="$10" {...props} />
    </ThemeProvider>,
  )

describe("BalanceHeader", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockHideAmount = false
  })

  it("renders the formatted balance", () => {
    const { getByText } = renderHeader({ formattedBalance: "$42.00" })

    expect(getByText("$42.00")).toBeTruthy()
  })

  it("caps font scaling on the balance so it cannot overrun the header (blink-wip#931)", () => {
    const { getByTestId } = renderHeader({ formattedBalance: "$42.00" })

    expect(getByTestId("balance-value").props.maxFontSizeMultiplier).toBeLessThanOrEqual(
      1.5,
    )
  })

  it("keeps the balance on one line, shrunk to fit, rather than wrapping (#3570)", () => {
    const { getByTestId } = renderHeader({ formattedBalance: "KSh5,120" })

    const balance = getByTestId("balance-value")
    expect(balance.props.numberOfLines).toBe(1)
    expect(balance.props.adjustsFontSizeToFit).toBe(true)
    expect(balance.props.children[0]).toBe("KSh5,120")
  })

  it("renders the hidden placeholder instead of the balance when the amount is hidden", () => {
    mockHideAmount = true

    const { getByTestId, queryByTestId } = renderHeader({ formattedBalance: "$42.00" })

    expect(getByTestId("hidden-balance-placeholder")).toBeTruthy()
    expect(queryByTestId("balance-value")).toBeNull()
  })

  it("renders no scalable text in the hidden placeholder (blink-wip#931)", () => {
    mockHideAmount = true

    const { getByTestId } = renderHeader()

    const placeholder = getByTestId("hidden-balance-placeholder")
    expect(within(placeholder).queryByText(/./)).toBeNull()
  })
})
