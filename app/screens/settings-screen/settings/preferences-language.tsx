import React from "react"
import { useEffectiveLanguage } from "@app/hooks/use-effective-language"
import { useI18nContext } from "@app/i18n/i18n-react"
import { RootStackParamList } from "@app/navigation/stack-param-lists"
import { useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from "@react-navigation/native-stack"

import { SettingsRow } from "../row"

export const LanguageSetting: React.FC = () => {
  const { LL, locale } = useI18nContext()
  const { navigate } = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const { loading } = useEffectiveLanguage()

  /** The chip names the language the app is showing, which "Set by OS" resolves too. */
  return (
    <SettingsRow
      loading={loading}
      title={LL.common.language()}
      badge={locale?.toUpperCase()}
      leftGaloyIcon="translate"
      action={() => navigate("language")}
    />
  )
}
