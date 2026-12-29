import React from "react"
import { Linking } from "react-native"
import { useTheme } from "@rn-vui/themed"

import { GaloyIcon } from "@app/components/atomic/galoy-icon"
import { TELEGRAM_COMMUNITY_URL } from "@app/components/contact-modal/contact-modal"
import { useI18nContext } from "@app/i18n/i18n-react"

import { SettingsExpandableRow } from "../expandable-row"
import { SETTINGS_ROW_ICON_SIZE, SettingsRow } from "../row"

export const X_COMMUNITY_URL = "https://x.com/blinkbtc"

const LinkIcon: React.FC = () => {
  const {
    theme: { colors },
  } = useTheme()
  return (
    <GaloyIcon
      name="arrow-square-out"
      size={SETTINGS_ROW_ICON_SIZE}
      color={colors.accent}
    />
  )
}

const TelegramRow: React.FC = () => {
  const { LL } = useI18nContext()
  return (
    <SettingsRow
      title={LL.support.telegram()}
      leftGaloyIcon="telegram-simple"
      rightIcon={<LinkIcon />}
      action={() => Linking.openURL(TELEGRAM_COMMUNITY_URL)}
    />
  )
}

const XRow: React.FC = () => {
  const { LL } = useI18nContext()
  return (
    <SettingsRow
      title={LL.SettingsScreen.twitter()}
      leftGaloyIcon="x-logo"
      rightIcon={<LinkIcon />}
      action={() => Linking.openURL(X_COMMUNITY_URL)}
    />
  )
}

const COMMUNITY_ITEMS = [TelegramRow, XRow]

export const JoinCommunitySetting: React.FC = () => {
  const { LL } = useI18nContext()

  return (
    <SettingsExpandableRow
      title={LL.support.joinTheCommunity()}
      leftGaloyIcon="people"
      items={COMMUNITY_ITEMS}
    />
  )
}
