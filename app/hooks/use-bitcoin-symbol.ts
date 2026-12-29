import { useCallback } from "react"

import { usePersistentStateContext } from "@app/store/persistent-state"
import {
  type BitcoinSymbol,
  getBitcoinSymbol,
  withBitcoinSymbol,
} from "@app/store/persistent-state/bitcoin-symbol"

type BitcoinSymbolReturn = {
  bitcoinSymbol: BitcoinSymbol
  setBitcoinSymbol: (symbol: BitcoinSymbol) => void
}

export const useBitcoinSymbol = (): BitcoinSymbolReturn => {
  const { persistentState, updateState } = usePersistentStateContext()

  const setBitcoinSymbol = useCallback(
    (symbol: BitcoinSymbol) => {
      updateState((prev) => prev && withBitcoinSymbol(prev, symbol))
    },
    [updateState],
  )

  return {
    bitcoinSymbol: getBitcoinSymbol(persistentState),
    setBitcoinSymbol,
  }
}
