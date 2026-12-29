import * as React from "react"
import ContentLoader, { Rect } from "react-content-loader/native"
import { TouchableOpacity, View, Text } from "react-native"

import { makeStyles, useTheme } from "@rn-vui/themed"

import { GaloyIcon } from "@app/components/atomic/galoy-icon"
import { HiddenBalancePlaceholder } from "@app/components/hidden-balance-placeholder/hidden-balance-placeholder"
import { useHideAmount } from "@app/graphql/hide-amount-context"
import { MAX_FONT_SIZE_MULTIPLIER } from "@app/rne-theme/text-scaling"
import { testProps } from "@app/utils/testProps"
import { fonts } from "@app/rne-theme/fonts"

/** The eye's box and its gap to the amount. The amount carries the same width on its
 *  other side, so it stays centred on the screen with the eye beside it. */
const EYE_BOX = 25
const EYE_GAP = 5

const Loader = () => {
  const styles = useStyles()
  return (
    <ContentLoader
      height={40}
      width={100}
      speed={1.2}
      backgroundColor={styles.loaderBackground.color}
      foregroundColor={styles.loaderForefound.color}
      viewBox="0 0 100 40"
    >
      <Rect x="0" y="0" rx="4" ry="4" width="100" height="40" />
    </ContentLoader>
  )
}

/** Splits "$2,415.86" into "$2,415" and ".86". The formatter is always en-US, so the
 *  decimal point is a dot; an amount with no fraction (sats, yen) stays whole. */
const splitFraction = (formatted: string): [string, string] => {
  const match = formatted.match(/^(.*\d)(\.\d+.*)$/)
  return match ? [match[1], match[2]] : [formatted, ""]
}

type Props = {
  loading: boolean
  formattedBalance?: string
}

export const BalanceHeader: React.FC<Props> = ({ loading, formattedBalance }) => {
  const styles = useStyles()
  const {
    theme: { colors },
  } = useTheme()

  const { hideAmount, toggleHideAmount } = useHideAmount()
  const [whole, fraction] = splitFraction(formattedBalance ?? "")

  return (
    <View {...testProps("balance-header")} style={styles.balanceHeaderContainer}>
      {hideAmount ? (
        <TouchableOpacity style={styles.balanceWrapper} onPress={toggleHideAmount}>
          <HiddenBalancePlaceholder size="large" />
          <View style={styles.hiddenEye} pointerEvents="none">
            <GaloyIcon name="eye-slash" size={25} color={colors.textSecondary} />
          </View>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.amountWrapper} onPress={toggleHideAmount}>
          <View style={styles.eye}>
            <GaloyIcon name="eye" size={20} color={colors.textSecondary} />
          </View>
          {loading ? (
            <Loader />
          ) : (
            // One line, shrunk to fit. The line limit keeps Android from resting the
            // shrink on the wrapper's height.
            <Text
              {...testProps("balance-value")}
              style={styles.primaryBalanceText}
              allowFontScaling
              maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {whole}
              {fraction ? <Text style={styles.fractionText}>{fraction}</Text> : null}
            </Text>
          )}
          <View style={styles.eyeCounterweight} />
        </TouchableOpacity>
      )}
    </View>
  )
}

const useStyles = makeStyles(({ colors }) => ({
  balanceHeaderContainer: {
    alignItems: "center",
    textAlign: "center",
  },
  balanceWrapper: {
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  hiddenEye: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  amountWrapper: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    paddingHorizontal: 20,
  },
  // Figma sits the eye 1.5dp below the amount's centre.
  eye: {
    width: EYE_BOX,
    height: EYE_BOX,
    marginTop: 3,
    marginRight: EYE_GAP,
    justifyContent: "center",
    alignItems: "center",
  },
  eyeCounterweight: {
    width: EYE_BOX + EYE_GAP,
  },
  primaryBalanceText: {
    flexShrink: 1,
    fontSize: 36,
    lineHeight: 34,
    fontFamily: fonts.bold,
    color: colors.textOnBackground,
  },
  fractionText: {
    fontSize: 20,
    lineHeight: 34,
    color: colors.textMuted,
  },
  loaderBackground: {
    color: colors.loaderBackground,
  },
  loaderForefound: {
    color: colors.loaderForeground,
  },
}))
