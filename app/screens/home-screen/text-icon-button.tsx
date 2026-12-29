import * as React from "react"
import { Pressable } from "react-native"
import { Text, makeStyles, useTheme } from "@rn-vui/themed"

import { GaloyIcon, IconNamesType } from "@app/components/atomic/galoy-icon"
import { testProps } from "@app/utils/testProps"

type Props = {
  title: string
  icon: IconNamesType
  onPress: () => void
}

/** The small label-and-icon pill beside the home screen's "Balances" title. */
export const TextIconButton: React.FC<Props> = ({ title, icon, onPress }) => {
  const styles = useStyles()
  const {
    theme: { colors },
  } = useTheme()

  return (
    <Pressable
      {...testProps(title || icon)}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <GaloyIcon name={icon} size={16} color={colors.accent} />
    </Pressable>
  )
}

const useStyles = makeStyles(({ colors }) => ({
  container: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 5,
    maxHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: colors.surfaceInteractive,
  },
  pressed: {
    backgroundColor: colors.surfacePressed,
  },
  title: {
    fontSize: 11,
    lineHeight: 13,
    color: colors.textOnBackground,
  },
}))
