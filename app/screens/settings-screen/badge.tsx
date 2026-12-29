import React from "react"
import { View } from "react-native"

import { makeStyles, Text } from "@rn-vui/themed"

type Props = {
  label: string
}

/** A settings row's current value (display currency, language) as a chip. */
export const SettingsBadge: React.FC<Props> = ({ label }) => {
  const styles = useStyles()

  return (
    <View style={styles.badge}>
      <Text bold style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  )
}

const useStyles = makeStyles(({ colors }) => ({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: colors.neutral,
  },
  // Figma's 10/13 label; it has no text style in the theme.
  label: {
    fontSize: 10,
    lineHeight: 13,
    color: colors.textSecondary,
  },
}))
