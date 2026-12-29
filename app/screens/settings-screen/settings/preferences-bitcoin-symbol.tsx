import React from "react"
import { useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from "@react-navigation/native-stack"

import { useBitcoinSymbol } from "@app/hooks/use-bitcoin-symbol"
import { useI18nContext } from "@app/i18n/i18n-react"
import { RootStackParamList } from "@app/navigation/stack-param-lists"

import { BITCOIN_SYMBOL_LABELS } from "../bitcoin-symbol-screen"
import { SettingsRow } from "../row"

export const BitcoinSymbolSetting: React.FC = () => {
  const { LL } = useI18nContext()
  const { navigate } = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const { bitcoinSymbol } = useBitcoinSymbol()

  return (
    <SettingsRow
      title={`${LL.SettingsScreen.bitcoinSymbol()}: ${BITCOIN_SYMBOL_LABELS[bitcoinSymbol]}`}
      leftGaloyIcon="bitcoin"
      action={() => navigate("bitcoinSymbol")}
    />
  )
}
