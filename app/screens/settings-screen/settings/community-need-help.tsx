import React, { useState } from "react"
import { Linking } from "react-native"
import { useTheme } from "@rn-vui/themed"
import { getReadableVersion } from "react-native-device-info"

import { GaloyIcon } from "@app/components/atomic/galoy-icon"
import ContactModal, {
  SupportChannels,
} from "@app/components/contact-modal/contact-modal"
import { DisabledFeature } from "@app/components/disabled-feature"
import { useEnhancedModePrompt } from "@app/components/enhanced-mode-prompt"
import { CONTACT_EMAIL_ADDRESS } from "@app/config"
import { useAppConfig } from "@app/hooks"
import { useSelfCustodialAccountMode } from "@app/self-custodial/hooks/use-self-custodial-account-mode"
import { useI18nContext } from "@app/i18n/i18n-react"
import { isIos } from "@app/utils/helper"

import { SETTINGS_ROW_ICON_SIZE, SettingsRow } from "../row"

export const NeedHelpSetting: React.FC = () => {
  const { LL } = useI18nContext()
  const {
    theme: { colors },
  } = useTheme()
  const { isAnonMode } = useSelfCustodialAccountMode()
  const { promptEnhancedMode } = useEnhancedModePrompt()

  const { appConfig } = useAppConfig()
  const bankName = appConfig.galoyInstance.name

  const [isModalVisible, setIsModalVisible] = useState(false)
  const toggleModal = () => setIsModalVisible((x) => !x)

  const contactMessageBody = LL.support.defaultSupportMessage({
    os: isIos ? "iOS" : "Android",
    version: getReadableVersion(),
    bankName,
  })

  const contactMessageSubject = LL.support.defaultEmailSubject({
    bankName,
  })

  /** Straight to a support email; a phone with no mail app gets the other channels. */
  const contactSupport = async () => {
    const mailto = `mailto:${CONTACT_EMAIL_ADDRESS}?subject=${encodeURIComponent(
      contactMessageSubject,
    )}&body=${encodeURIComponent(contactMessageBody)}`
    try {
      await Linking.openURL(mailto)
    } catch {
      toggleModal()
    }
  }

  return (
    <>
      <DisabledFeature
        disabled={isAnonMode}
        onDisabledPress={promptEnhancedMode}
        accessibilityLabel={LL.support.contactUs()}
      >
        <SettingsRow
          title={LL.support.contactUs()}
          leftGaloyIcon="email-add"
          rightIcon={
            <GaloyIcon
              name="arrow-square-out"
              size={SETTINGS_ROW_ICON_SIZE}
              color={colors.accent}
            />
          }
          action={contactSupport}
        />
      </DisabledFeature>
      <ContactModal
        isVisible={isModalVisible}
        toggleModal={toggleModal}
        messageBody={contactMessageBody}
        messageSubject={contactMessageSubject}
        supportChannels={[
          SupportChannels.Faq,
          SupportChannels.StatusPage,
          SupportChannels.EmailCopy,
        ]}
      />
    </>
  )
}
