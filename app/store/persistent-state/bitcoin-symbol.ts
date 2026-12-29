import { resolveAccountKey } from "./account-key"
import { PersistentState } from "./state-migrations"

/** How bitcoin amounts are labelled: "10,000 SAT", "₿10,000" or "10,000 sats". */
export const BitcoinSymbol = {
  Sat: "SAT",
  Bitcoin: "BTC",
  Sats: "sats",
} as const

export type BitcoinSymbol = (typeof BitcoinSymbol)[keyof typeof BitcoinSymbol]

const DEFAULT_BITCOIN_SYMBOL: BitcoinSymbol = BitcoinSymbol.Sat

export const getBitcoinSymbol = (state: PersistentState): BitcoinSymbol =>
  state.bitcoinSymbolByAccountId?.[resolveAccountKey(state)] ?? DEFAULT_BITCOIN_SYMBOL

export const withBitcoinSymbol = (
  state: PersistentState,
  symbol: BitcoinSymbol,
): PersistentState => {
  const key = resolveAccountKey(state)
  if (!key) return state
  return {
    ...state,
    bitcoinSymbolByAccountId: {
      ...state.bitcoinSymbolByAccountId,
      [key]: symbol,
    },
  }
}
