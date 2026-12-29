import React, { useState } from "react"
import ContentLoader, { Rect } from "react-content-loader/native"
import { Pressable, View } from "react-native"

import { gql } from "@apollo/client"
import { radius } from "@app/rne-theme/radius"
import { DisabledFeature } from "@app/components/disabled-feature"
import { useRestrictedRegion } from "@app/components/restricted-region"
import { useWalletOverviewScreenQuery, WalletCurrency } from "@app/graphql/generated"
import { useHideAmount } from "@app/graphql/hide-amount-context"
import { useIsAuthed } from "@app/graphql/is-authed-context"
import {
  AccountBalance,
  getBtcWallet,
  getCardAccount,
  getUsdWallet,
  getWallets,
} from "@app/graphql/wallets-utils"
import { useDisplayCurrency } from "@app/hooks/use-display-currency"
import { useDollarBalanceGate } from "@app/hooks/use-dollar-balance-restricted"
import { useI18nContext } from "@app/i18n/i18n-react"
import { TranslationFunctions } from "@app/i18n/i18n-types"
import { GateReason } from "@app/types/account"
import { CARD, toBtcMoneyAmount, toUsdMoneyAmount } from "@app/types/amounts"
import { testProps } from "@app/utils/testProps"
import { makeStyles, Text } from "@rn-vui/themed"

import { HiddenBalancePlaceholder } from "@app/components/hidden-balance-placeholder/hidden-balance-placeholder"
import { useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from "@react-navigation/native-stack"
import { NotificationBadge } from "@app/components/notification-badge"
import { RootStackParamList } from "@app/navigation/stack-param-lists"
import { CurrencyPill, useEqualPillWidth } from "../atomic/currency-pill"

/** The skeleton matches the currency pill's height, so the balances replace it without
 *  moving the list. */
const BALANCE_ROW_CONTENT_HEIGHT = 30

const Loader = () => {
  const styles = useStyles()
  return (
    <View style={styles.loaderContainer} testID="balance-skeleton">
      <ContentLoader
        height={BALANCE_ROW_CONTENT_HEIGHT}
        width={"60%"}
        speed={1.2}
        backgroundColor={styles.loaderBackground.color}
        foregroundColor={styles.loaderForefound.color}
      >
        <Rect x="0" y="0" rx="4" ry="4" width="100%" height="100%" />
      </ContentLoader>
    </View>
  )
}

gql`
  query walletOverviewScreen {
    me {
      id
      defaultAccount {
        id
        wallets {
          id
          balance
          walletCurrency
        }
      }
    }
  }
`

type UnavailableLabelInputs = {
  reason: GateReason | null
  isRestrictedRegion: boolean
}

/**
 * A network with no dollar token, Anon and an undetermined region each get their own
 * words; a decided restriction keeps the region label. The sanctions block outranks the
 * undetermined region, in the same order the gated tap resolves: a sanctioned row opens
 * the sanctions modal, so a label inviting the user to pull and retry would promise a
 * check that cannot reopen it.
 */
const unavailableLabelFor = (
  { reason, isRestrictedRegion }: UnavailableLabelInputs,
  LL: TranslationFunctions,
): string => {
  if (reason === GateReason.Network) return LL.StablesatsRestriction.networkWalletLabel()
  if (reason === GateReason.Anon) return LL.StablesatsRestriction.anonModeWalletLabel()
  if (isRestrictedRegion) return LL.StablesatsRestriction.walletLabel()
  if (reason === GateReason.UnknownRegion) {
    return LL.StablesatsRestriction.unknownRegionWalletLabel()
  }
  return LL.StablesatsRestriction.walletLabel()
}

const DIVIDER_HEIGHT = 1

type Props = {
  loading: boolean
  onGatedTap?: () => void
  accounts?: readonly AccountBalance[]
  showBtcNotification?: boolean
  showUsdNotification?: boolean
  /** Drawn centred on the divider between the Bitcoin and Dollar rows, over both. */
  dividerAccessory?: React.ReactNode
}

const WalletOverview: React.FC<Props> = ({
  loading,
  onGatedTap,
  accounts,
  showBtcNotification = false,
  showUsdNotification = false,
  dividerAccessory,
}) => {
  const {
    isGated: isDollarBalanceGated,
    isRegionPending,
    reason: dollarBalanceGateReason,
  } = useDollarBalanceGate()
  const { isRestrictedRegion } = useRestrictedRegion()
  const isDollarRowUnavailable = isDollarBalanceGated || isRestrictedRegion
  const { hideAmount } = useHideAmount()

  const { LL } = useI18nContext()
  const unavailableLabel = unavailableLabelFor(
    { reason: dollarBalanceGateReason, isRestrictedRegion },
    LL,
  )
  const isAuthed = useIsAuthed()
  const styles = useStyles()
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

  const { formatMoneyAmount } = useDisplayCurrency()

  /** Each row shows its own unit only, sats or dollars, never the display currency. */
  let btcInUnderlyingCurrency: string | undefined = "0 sat"
  let usdInUnderlyingCurrency: string | undefined = "$0.00"
  let cardBalanceFormatted: string | undefined = undefined

  /** Only supplied wallets make the fallback query unnecessary: a card on its own does
   *  not carry the wallet balances, so it still needs them from the query. */
  const suppliedWallets = getWallets(accounts)
  const hasWallets = Boolean(suppliedWallets?.length)
  const { data } = useWalletOverviewScreenQuery({ skip: !isAuthed || hasWallets })
  const wallets = hasWallets ? suppliedWallets : data?.me?.defaultAccount?.wallets
  const cardAccount = getCardAccount(accounts)
  const cardBalance = cardAccount?.balance
  const isCardBalanceKnown = cardBalance !== undefined

  const hasUsdBalance = (getUsdWallet(wallets)?.balance ?? 0) > 0
  /** A gated balance still shows its amount (the row stays disabled); the label only
   *  stands in when there is nothing to show. */
  const showsUnavailableLabel = isDollarRowUnavailable && !hasUsdBalance

  if (isAuthed || hasWallets) {
    const btcWallet = getBtcWallet(wallets)
    const usdWallet = getUsdWallet(wallets)

    const btcWalletBalance = toBtcMoneyAmount(btcWallet?.balance ?? NaN)

    const usdWalletBalance = toUsdMoneyAmount(usdWallet?.balance ?? NaN)

    btcInUnderlyingCurrency = formatMoneyAmount({ moneyAmount: btcWalletBalance })
    usdInUnderlyingCurrency = formatMoneyAmount({ moneyAmount: usdWalletBalance })
  }

  if (isCardBalanceKnown) {
    cardBalanceFormatted = formatMoneyAmount({
      moneyAmount: toBtcMoneyAmount(cardBalance),
    })
  }
  const isCardBalanceLoading = loading || !isCardBalanceKnown

  const openTransactionHistory = (currencyFilter: WalletCurrency) => {
    if (!wallets || wallets.length === 0) return
    navigation.navigate("transactionHistory", {
      wallets,
      currencyFilter,
    })
  }

  const [pressedBtc, setPressedBtc] = useState(false)
  const [pressedUsd, setPressedUsd] = useState(false)
  const [pressedCard, setPressedCard] = useState(false)
  const { widthStyle: pillWidthStyle, onPillLayout } = useEqualPillWidth()
  /** The Bitcoin row's height is where the divider sits; it grows with the font scale. */
  const [btcRowHeight, setBtcRowHeight] = useState<number>()

  /** The dollar row rides the same loader while the region resolves, and stays inert
   *  meanwhile: reading the unresolved region as unrestricted is what showed a restricted
   *  user their balance at launch. The explanation waits too, since it would be wrong for
   *  a user who turns out to be unrestricted. */
  const isDollarBalanceLoading = loading || isRegionPending
  const isDollarRowInert = isDollarRowUnavailable || isRegionPending
  const onDollarGatedPress = isRegionPending ? undefined : onGatedTap
  /** Carries the reason, since gating the row hides the label that states it. */
  const dollarRowAccessibilityLabel = isDollarRowUnavailable
    ? `${LL.common.dollar()}, ${unavailableLabel}`
    : LL.common.dollar()

  return (
    <View style={styles.container}>
      <Pressable
        onLayout={(event) => setBtcRowHeight(event.nativeEvent.layout.height)}
        onPressIn={() => setPressedBtc(true)}
        onPressOut={() => setPressedBtc(false)}
        onPress={() => {
          openTransactionHistory(WalletCurrency.Btc)
        }}
      >
        <View style={styles.displayTextView}>
          <View style={styles.currency}>
            <View style={styles.bubbleWrapper} pointerEvents="box-none">
              <View style={pressedBtc && styles.pressedOpacity}>
                <CurrencyPill
                  currency={WalletCurrency.Btc}
                  containerSize="medium"
                  containerStyle={pillWidthStyle}
                  onLayout={onPillLayout(WalletCurrency.Btc)}
                />
              </View>
              <NotificationBadge visible={showBtcNotification} />
            </View>
          </View>
          {loading ? (
            <Loader />
          ) : hideAmount ? (
            <HiddenBalancePlaceholder size="small" />
          ) : (
            <View style={[styles.hideableArea, pressedBtc && styles.pressedOpacity]}>
              <Text bold style={styles.balanceText} {...testProps("bitcoin-balance")}>
                {btcInUnderlyingCurrency}
              </Text>
            </View>
          )}
        </View>
      </Pressable>

      <View style={styles.separator} />

      <DisabledFeature
        disabled={isDollarRowInert}
        onDisabledPress={onDollarGatedPress}
        accessibilityLabel={dollarRowAccessibilityLabel}
      >
        <Pressable
          onPressIn={() => setPressedUsd(true)}
          onPressOut={() => setPressedUsd(false)}
          onPress={() => {
            openTransactionHistory(WalletCurrency.Usd)
          }}
        >
          <View style={styles.displayTextView}>
            <View style={styles.currency}>
              <View style={styles.bubbleWrapper} pointerEvents="box-none">
                <View style={pressedUsd && styles.pressedOpacity}>
                  <CurrencyPill
                    currency={WalletCurrency.Usd}
                    containerSize="medium"
                    containerStyle={pillWidthStyle}
                    onLayout={onPillLayout(WalletCurrency.Usd)}
                  />
                </View>
                <NotificationBadge visible={showUsdNotification} />
              </View>
            </View>
            {isDollarBalanceLoading ? (
              <Loader />
            ) : showsUnavailableLabel ? (
              <View style={[styles.hideableArea, styles.restrictionLabel]}>
                <Text type="p2" style={styles.restrictionLabelText}>
                  {unavailableLabel}
                </Text>
              </View>
            ) : (
              <View style={[styles.hideableArea, pressedUsd && styles.pressedOpacity]}>
                {!hideAmount && (
                  <Text
                    {...testProps("stablesats-balance")}
                    bold
                    style={styles.balanceText}
                  >
                    {usdInUnderlyingCurrency}
                  </Text>
                )}
                {hideAmount && <HiddenBalancePlaceholder size="small" />}
              </View>
            )}
          </View>
        </Pressable>
      </DisabledFeature>

      {cardAccount && (
        <>
          <View style={styles.separator} />
          <Pressable
            onPressIn={() => setPressedCard(true)}
            onPressOut={() => setPressedCard(false)}
            onPress={() => navigation.navigate("cardDashboardScreen")}
          >
            <View style={styles.displayTextView}>
              <View style={styles.currency}>
                <View style={styles.bubbleWrapper} pointerEvents="box-none">
                  <View style={pressedCard && styles.pressedOpacity}>
                    <CurrencyPill
                      currency={CARD}
                      containerSize="medium"
                      containerStyle={pillWidthStyle}
                      onLayout={onPillLayout(CARD)}
                    />
                  </View>
                </View>
              </View>
              {isCardBalanceLoading ? (
                <Loader />
              ) : hideAmount ? (
                <HiddenBalancePlaceholder size="small" />
              ) : (
                <View style={[styles.hideableArea, pressedCard && styles.pressedOpacity]}>
                  <Text bold style={styles.balanceText} {...testProps("card-balance")}>
                    {cardBalanceFormatted}
                  </Text>
                </View>
              )}
            </View>
          </Pressable>
        </>
      )}

      {/* Last, so it draws and takes touches over both rows. Inside the card, not the
          1dp divider, since Android drops touches outside a parent's bounds. Unseen until
          the Bitcoin row has been measured, so it never shows anywhere but the divider. */}
      {dividerAccessory && (
        <View
          style={[
            styles.dividerAccessory,
            btcRowHeight === undefined
              ? styles.unmeasured
              : { top: btcRowHeight + DIVIDER_HEIGHT / 2 },
          ]}
          pointerEvents="box-none"
        >
          {dividerAccessory}
        </View>
      )}
    </View>
  )
}

export default WalletOverview

const useStyles = makeStyles(({ colors }) => ({
  // No padding: each row carries its own, so the divider can stop short of the edges.
  container: {
    backgroundColor: colors.surfaceInteractive,
    display: "flex",
    flexDirection: "column",
    borderRadius: radius.default,
  },
  loaderBackground: {
    color: colors.loaderBackground,
  },
  loaderForefound: {
    color: colors.loaderForeground,
  },
  displayTextView: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    columnGap: 20,
    paddingHorizontal: 14,
    paddingVertical: 20,
  },
  separator: {
    height: DIVIDER_HEIGHT,
    backgroundColor: colors.neutral,
    marginHorizontal: 14,
  },
  currency: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    columnGap: 10,
  },
  bubbleWrapper: {
    position: "relative",
  },
  hideableArea: {
    alignItems: "flex-end",
  },
  restrictionLabel: {
    flex: 1,
    marginLeft: 8,
  },
  restrictionLabelText: {
    textAlign: "right",
  },
  balanceText: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: "right",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  pressedOpacity: { opacity: 0.7 },
  // Its box is the accessory's own, so the whole of it takes touches; shifted up by half
  // to centre on the divider.
  dividerAccessory: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    transform: [{ translateY: "-50%" }],
  },
  unmeasured: { opacity: 0 },
}))
