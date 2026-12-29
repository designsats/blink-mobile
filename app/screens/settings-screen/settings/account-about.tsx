import React from "react"
import { useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from "@react-navigation/native-stack"

import { useI18nContext } from "@app/i18n/i18n-react"
import { RootStackParamList } from "@app/navigation/stack-param-lists"

import { SettingsRow } from "../row"

/** The way into the Account screen, which the old "Your account: …" row used to be. */
export const AboutAccountSetting: React.FC = () => {
  const { LL } = useI18nContext()
  const { navigate } = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

  return (
    <SettingsRow
      title={LL.SettingsScreen.about()}
      leftGaloyIcon="info"
      action={() => navigate("accountScreen")}
    />
  )
}
