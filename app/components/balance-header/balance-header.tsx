import * as React from "react"
import ContentLoader, { Rect } from "react-content-loader/native"
import { TouchableOpacity, View, Text } from "react-native"

import { makeStyles } from "@rn-vui/themed"

import { HiddenBalancePlaceholder } from "@app/components/hidden-balance-placeholder/hidden-balance-placeholder"
import { useHideAmount } from "@app/graphql/hide-amount-context"
import { MAX_FONT_SIZE_MULTIPLIER } from "@app/rne-theme/text-scaling"
import { testProps } from "@app/utils/testProps"
import { fonts } from "@app/rne-theme/fonts"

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
  /** The total in its default unit, bitcoin. */
  formattedBalance?: string
  /** The same total in the display currency. Given, a tap steps bitcoin → display
   *  currency → hidden → bitcoin; left out, a tap only hides and reveals. */
  formattedDisplayBalance?: string
}

export const BalanceHeader: React.FC<Props> = ({
  loading,
  formattedBalance,
  formattedDisplayBalance,
}) => {
  const styles = useStyles()

  const { hideAmount, toggleHideAmount } = useHideAmount()
  const [showsDisplayCurrency, setShowsDisplayCurrency] = React.useState(false)

  /** A display currency that reads the same as bitcoin (no rate, or sats as the display
   *  unit) is no step of its own. */
  const hasDisplayStep =
    formattedDisplayBalance !== undefined && formattedDisplayBalance !== formattedBalance
  const shownBalance =
    showsDisplayCurrency && hasDisplayStep ? formattedDisplayBalance : formattedBalance
  const [whole, fraction] = splitFraction(shownBalance ?? "")

  const rotateBalance = () => {
    if (hideAmount) {
      setShowsDisplayCurrency(false)
      toggleHideAmount()
      return
    }
    if (hasDisplayStep && !showsDisplayCurrency) {
      setShowsDisplayCurrency(true)
      return
    }
    setShowsDisplayCurrency(false)
    toggleHideAmount()
  }

  return (
    <View {...testProps("balance-header")} style={styles.balanceHeaderContainer}>
      {hideAmount ? (
        <TouchableOpacity style={styles.balanceWrapper} onPress={rotateBalance}>
          <HiddenBalancePlaceholder size="large" />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.amountWrapper} onPress={rotateBalance}>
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
  amountWrapper: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    paddingHorizontal: 20,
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
