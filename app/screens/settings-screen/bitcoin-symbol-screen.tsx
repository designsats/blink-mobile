import React from "react"
import { Pressable, View } from "react-native"

import { Divider, makeStyles, Text, useTheme } from "@rn-vui/themed"

import { Switch } from "@app/components/atomic/switch"
import { radius } from "@app/rne-theme/radius"
import { Screen } from "@app/components/screen"
import { useBitcoinSymbol } from "@app/hooks/use-bitcoin-symbol"
import { BitcoinSymbol } from "@app/store/persistent-state/bitcoin-symbol"
import { testProps } from "@app/utils/testProps"

const PREVIEW_AMOUNT = "10,000"

/** Units, not words: they read the same in every locale. */
export const BITCOIN_SYMBOL_LABELS: Record<BitcoinSymbol, string> = {
  [BitcoinSymbol.Sat]: "SAT",
  [BitcoinSymbol.Bitcoin]: "₿",
  [BitcoinSymbol.Sats]: "sats",
}

const OPTIONS: BitcoinSymbol[] = [
  BitcoinSymbol.Sat,
  BitcoinSymbol.Bitcoin,
  BitcoinSymbol.Sats,
]

const Preview: React.FC<{ symbol: BitcoinSymbol }> = ({ symbol }) => {
  const styles = useStyles()

  return (
    <View style={styles.preview} {...testProps("bitcoin-symbol-preview")}>
      {symbol === BitcoinSymbol.Bitcoin && (
        <Text bold style={[styles.amount, styles.unit]}>
          {BITCOIN_SYMBOL_LABELS[symbol]}
        </Text>
      )}
      <Text bold style={styles.amount}>
        {PREVIEW_AMOUNT}
      </Text>
      {symbol === BitcoinSymbol.Sat && (
        <Text bold style={[styles.amount, styles.unit]}>
          {BITCOIN_SYMBOL_LABELS[symbol]}
        </Text>
      )}
      {symbol === BitcoinSymbol.Sats && (
        <Text bold style={[styles.amount, styles.unit, styles.unitDim]}>
          {BITCOIN_SYMBOL_LABELS[symbol]}
        </Text>
      )}
    </View>
  )
}

/**
 * The three switches are one single choice: turning one on turns the others off, and
 * the active one can't be turned off. The row is the radio button; the switch only
 * shows its state.
 */
export const BitcoinSymbolScreen: React.FC = () => {
  const styles = useStyles()
  const {
    theme: { colors },
  } = useTheme()
  const { bitcoinSymbol, setBitcoinSymbol } = useBitcoinSymbol()

  return (
    <Screen preset="scroll" style={styles.body}>
      <Preview symbol={bitcoinSymbol} />
      <View style={styles.menuGroup} accessibilityRole="radiogroup">
        {OPTIONS.map((option, index) => {
          const selected = option === bitcoinSymbol
          return (
            <View key={option}>
              <Pressable
                style={styles.row}
                onPress={() => setBitcoinSymbol(option)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={BITCOIN_SYMBOL_LABELS[option]}
                testID={`bitcoin-symbol-${option}`}
              >
                <Text type="p3" style={styles.label}>
                  {BITCOIN_SYMBOL_LABELS[option]}
                </Text>
                <View
                  pointerEvents="none"
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  <Switch value={selected} onValueChange={() => {}} />
                </View>
              </Pressable>
              {index < OPTIONS.length - 1 && (
                <Divider color={colors.neutral} style={styles.divider} />
              )}
            </View>
          )
        })}
      </View>
    </Screen>
  )
}

const useStyles = makeStyles(({ colors }) => ({
  body: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    rowGap: 14,
  },
  preview: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    columnGap: 4,
    paddingVertical: 5,
  },
  // Figma Bold 32/34 amount with a Bold 20 unit; neither has a theme text style.
  amount: {
    fontSize: 32,
    lineHeight: 34,
    color: colors.textOnBackground,
  },
  unit: {
    fontSize: 20,
  },
  unitDim: {
    color: colors.textMuted,
  },
  menuGroup: {
    borderRadius: radius.default,
    backgroundColor: colors.surfaceInteractive,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 14,
    minHeight: 52,
    paddingLeft: 14,
    paddingRight: 10,
  },
  label: {
    flex: 1,
    lineHeight: 20,
  },
  divider: {
    marginHorizontal: 14,
  },
}))
