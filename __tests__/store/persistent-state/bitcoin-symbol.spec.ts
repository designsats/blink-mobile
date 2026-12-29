import {
  BitcoinSymbol,
  getBitcoinSymbol,
  withBitcoinSymbol,
} from "@app/store/persistent-state/bitcoin-symbol"
import { defaultPersistentState } from "@app/store/persistent-state/state-migrations"
import { DefaultAccountId } from "@app/types/wallet"

const SELF_CUSTODIAL_ID = "self-custodial-account"

const stateForAccount = (activeAccountId?: string) => ({
  ...defaultPersistentState,
  activeAccountId,
})

describe("getBitcoinSymbol", () => {
  it("is SAT when nothing was ever chosen", () => {
    expect(getBitcoinSymbol(stateForAccount(SELF_CUSTODIAL_ID))).toBe(BitcoinSymbol.Sat)
  })

  it("reads the custodial slot when no self-custodial account is active", () => {
    const state = {
      ...stateForAccount(undefined),
      bitcoinSymbolByAccountId: { [DefaultAccountId.Custodial]: BitcoinSymbol.Sats },
    }

    expect(getBitcoinSymbol(state)).toBe(BitcoinSymbol.Sats)
  })
})

describe("withBitcoinSymbol", () => {
  it("records the choice under the active account and leaves others alone", () => {
    const state = {
      ...stateForAccount(SELF_CUSTODIAL_ID),
      bitcoinSymbolByAccountId: { [DefaultAccountId.Custodial]: BitcoinSymbol.Sats },
    }

    const next = withBitcoinSymbol(state, BitcoinSymbol.Bitcoin)

    expect(next.bitcoinSymbolByAccountId).toEqual({
      [DefaultAccountId.Custodial]: BitcoinSymbol.Sats,
      [SELF_CUSTODIAL_ID]: BitcoinSymbol.Bitcoin,
    })
    expect(getBitcoinSymbol(next)).toBe(BitcoinSymbol.Bitcoin)
  })
})
