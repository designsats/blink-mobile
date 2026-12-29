import React from "react"

import { useI18nContext } from "@app/i18n/i18n-react"

import { SettingsExpandableRow } from "../expandable-row"
import { AccountBtcpay } from "./account-btcpay"
import { AccountDonationButton } from "./account-donation-button"
import { AccountLNAddress } from "./account-ln-address"
import { AccountPOS } from "./account-pos"
import { AccountStaticQR } from "./account-static-qr"
import { AccountWoocommerce } from "./account-woocommerce"
import { PhoneLnAddress } from "./phone-ln-address"
import { usePayLinks } from "./use-pay-links"

const PAY_ITEMS = [
  AccountLNAddress,
  PhoneLnAddress,
  AccountPOS,
  AccountStaticQR,
  AccountDonationButton,
  AccountBtcpay,
  AccountWoocommerce,
]

/**
 * Every pay link hangs off the account's address, so they open in place under one row.
 * With no address yet there is nothing to open: the address row alone stands in, and
 * offers to create one.
 */
export const WaysToGetPaidSetting: React.FC = () => {
  const { LL } = useI18nContext()
  const { username, loading } = usePayLinks()

  if (loading || !username) return <AccountLNAddress />

  return (
    <SettingsExpandableRow
      title={LL.SettingsScreen.addressScreen()}
      leftGaloyIcon="btc-hand"
      items={PAY_ITEMS}
    />
  )
}
