import React from "react"
import { fireEvent, render, screen } from "@testing-library/react-native"

import { BitcoinSymbolScreen } from "@app/screens/settings-screen/bitcoin-symbol-screen"
import { BitcoinSymbol } from "@app/store/persistent-state/bitcoin-symbol"

import { ContextForScreen } from "../helper"

/** The app Switch calls useAnimatedStyle with no dependency array. */
jest.mock("react-native-reanimated", () => ({
  __esModule: true,
  ...jest.requireActual("react-native-reanimated"),
  useAnimatedStyle: () => ({}),
}))

let mockSymbol: BitcoinSymbol = BitcoinSymbol.Sat
const mockSetBitcoinSymbol = jest.fn((symbol: BitcoinSymbol) => {
  mockSymbol = symbol
})

jest.mock("@app/hooks/use-bitcoin-symbol", () => ({
  useBitcoinSymbol: () => ({
    bitcoinSymbol: mockSymbol,
    setBitcoinSymbol: mockSetBitcoinSymbol,
  }),
}))

const checkedOf = (symbol: BitcoinSymbol) =>
  screen.getByTestId(`bitcoin-symbol-${symbol}`).props.accessibilityState.checked

describe("BitcoinSymbolScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockSymbol = BitcoinSymbol.Sat
  })

  it("checks only the active symbol, SAT by default", () => {
    render(
      <ContextForScreen>
        <BitcoinSymbolScreen />
      </ContextForScreen>,
    )

    expect(checkedOf(BitcoinSymbol.Sat)).toBe(true)
    expect(checkedOf(BitcoinSymbol.Bitcoin)).toBe(false)
    expect(checkedOf(BitcoinSymbol.Sats)).toBe(false)
  })

  it("selects another symbol as a single choice", () => {
    const { rerender } = render(
      <ContextForScreen>
        <BitcoinSymbolScreen />
      </ContextForScreen>,
    )

    fireEvent.press(screen.getByTestId(`bitcoin-symbol-${BitcoinSymbol.Sats}`))
    rerender(
      <ContextForScreen>
        <BitcoinSymbolScreen />
      </ContextForScreen>,
    )

    expect(mockSetBitcoinSymbol).toHaveBeenCalledWith(BitcoinSymbol.Sats)
    expect(checkedOf(BitcoinSymbol.Sats)).toBe(true)
    expect(checkedOf(BitcoinSymbol.Sat)).toBe(false)
  })

  it("keeps the active symbol on when it is pressed again", () => {
    render(
      <ContextForScreen>
        <BitcoinSymbolScreen />
      </ContextForScreen>,
    )

    fireEvent.press(screen.getByTestId(`bitcoin-symbol-${BitcoinSymbol.Sat}`))

    expect(mockSetBitcoinSymbol).toHaveBeenCalledWith(BitcoinSymbol.Sat)
    expect(checkedOf(BitcoinSymbol.Sat)).toBe(true)
  })
})
