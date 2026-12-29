import React, { useCallback, useState } from "react"
import { View } from "react-native"
import { useFocusEffect, useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from "@react-navigation/native-stack"
import { makeStyles, useTheme } from "@rn-vui/themed"

import { useSecurityScore } from "@app/hooks/use-security-score"
import { useI18nContext } from "@app/i18n/i18n-react"
import { RootStackParamList } from "@app/navigation/stack-param-lists"
import type { SecurityScoreLevel } from "@app/types/security-score"
import KeyStoreWrapper from "@app/utils/storage/secureStorage"

import { SettingsRow } from "../row"

type DeviceLock = {
  isBiometricsEnabled: boolean
  isPinEnabled: boolean
}

const NO_DEVICE_LOCK: DeviceLock = { isBiometricsEnabled: false, isPinEnabled: false }

const readDeviceLock = async (): Promise<DeviceLock> => ({
  isBiometricsEnabled: await KeyStoreWrapper.getIsBiometricsEnabled(),
  isPinEnabled: await KeyStoreWrapper.getIsPinEnabled(),
})

/**
 * The device lock lives in the keystore, so it is read again whenever Settings comes
 * back into view: the Security center is where it changes.
 */
const useDeviceLock = (): DeviceLock | null => {
  const [deviceLock, setDeviceLock] = useState<DeviceLock | null>(null)

  useFocusEffect(
    useCallback(() => {
      let active = true
      readDeviceLock()
        .then((lock) => active && setDeviceLock(lock))
        .catch(() => active && setDeviceLock(NO_DEVICE_LOCK))
      return () => {
        active = false
      }
    }, []),
  )

  return deviceLock
}

/** The nudge dot in the Security score card's colours: at risk, almost there, all set. */
const SecurityNudge: React.FC<{ level: SecurityScoreLevel }> = ({ level }) => {
  const styles = useStyles()
  const {
    theme: { colors },
  } = useTheme()
  const { LL } = useI18nContext()

  const copy = LL.SecurityScreen.securityScore
  const levels: Record<SecurityScoreLevel, { color: string; label: () => string }> = {
    low: { color: colors.error, label: copy.levelLow },
    medium: { color: colors.warning, label: copy.levelMedium },
    high: { color: colors.success, label: copy.levelHigh },
  }

  return (
    <View
      style={[styles.dot, { backgroundColor: levels[level].color }]}
      testID={`security-nudge-${level}`}
      accessibilityLabel={levels[level].label()}
    />
  )
}

export const OnDeviceSecuritySetting: React.FC = () => {
  const { LL } = useI18nContext()
  const { navigate } = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const deviceLock = useDeviceLock()
  const score = useSecurityScore(deviceLock ?? NO_DEVICE_LOCK)

  const securityAction = async () => {
    const { isBiometricsEnabled, isPinEnabled } = deviceLock ?? (await readDeviceLock())

    navigate("security", {
      mIsBiometricsEnabled: isBiometricsEnabled,
      mIsPinEnabled: isPinEnabled,
    })
  }

  /** No dot until the keystore answers, so it never flashes red on a locked phone. */
  const nudge = deviceLock && score ? <SecurityNudge level={score.level} /> : undefined

  return (
    <SettingsRow
      title={LL.SettingsScreen.securityCenter()}
      leftGaloyIcon="shield"
      extraComponentBesideTitle={nudge}
      action={securityAction}
    />
  )
}

const useStyles = makeStyles(() => ({
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
}))
