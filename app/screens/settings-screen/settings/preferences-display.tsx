import React from "react"

import { useDisplayCurrency } from "@app/hooks/use-display-currency"
import { useI18nContext } from "@app/i18n/i18n-react"

import { SettingsExpandableRow } from "../expandable-row"
import { BitcoinSymbolSetting } from "./preferences-bitcoin-symbol"
import { CurrencySetting } from "./preferences-currency"
import { ThemeSetting } from "./preferences-theme"

const DISPLAY_ITEMS = [CurrencySetting, BitcoinSymbolSetting, ThemeSetting]

/** Every row under Display pushes its own picker, so Display itself only opens in place. */
export const DisplaySetting: React.FC = () => {
  const { LL } = useI18nContext()
  const { displayCurrency } = useDisplayCurrency()

  return (
    <SettingsExpandableRow
      title={LL.SettingsScreen.display()}
      leftGaloyIcon="bitcoin"
      badge={displayCurrency}
      items={DISPLAY_ITEMS}
    />
  )
}
