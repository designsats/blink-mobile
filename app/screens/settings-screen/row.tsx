import React, { useState } from "react"
import { ActivityIndicator, Pressable, View } from "react-native"

import { testProps } from "@app/utils/testProps"
import { makeStyles, Text, Skeleton, useTheme } from "@rn-vui/themed"
import { GaloyIcon, IconNamesType } from "@app/components/atomic/galoy-icon"

import { SettingsBadge } from "./badge"

/** Figma draws settings glyphs in a 16 frame; the 14px glyph inside it is the icon's own inset. */
export const SETTINGS_ROW_ICON_SIZE = 16

type Props = {
  title: string
  subtitle?: string
  subtitleShorter?: boolean
  leftGaloyIcon?: IconNamesType | React.ReactElement
  rightIcon?: IconNamesType | null | React.ReactElement
  extraComponentBesideTitle?: React.ReactElement
  /** The row's current value, drawn as a chip in front of the right icon. */
  badge?: string
  action: (() => void | Promise<void>) | null
  rightIconAction?: () => void | Promise<void>
  loading?: boolean
  spinner?: boolean
  expanded?: boolean
  /** Set on a row that opens rows in place, so screen readers announce its state. */
  disclosureExpanded?: boolean
}

export const SettingsRow: React.FC<Props> = ({
  title,
  subtitle,
  subtitleShorter,
  leftGaloyIcon,
  rightIcon = "",
  action,
  rightIconAction = action,
  extraComponentBesideTitle,
  badge,
  loading,
  spinner,
  expanded = false,
  disclosureExpanded,
}) => {
  const [hovering, setHovering] = useState(false)
  const styles = useStyles({ hovering })
  const {
    theme: { colors },
  } = useTheme()

  if (loading) return <Skeleton style={styles.placeholder} animation="pulse" />
  if (spinner)
    return (
      <View style={[styles.placeholder, styles.center]}>
        <ActivityIndicator />
      </View>
    )

  const defaultIcon: IconNamesType = expanded ? "caret-down" : "caret-right"
  const hasLeftIcon = Boolean(leftGaloyIcon)
  const LeftIcon =
    hasLeftIcon &&
    leftGaloyIcon &&
    (typeof leftGaloyIcon === "string" ? (
      <GaloyIcon name={leftGaloyIcon as IconNamesType} size={SETTINGS_ROW_ICON_SIZE} />
    ) : (
      leftGaloyIcon
    ))
  const RightIcon =
    rightIcon !== null &&
    (typeof rightIcon === "string" ? (
      <GaloyIcon
        name={(rightIcon as IconNamesType) || defaultIcon}
        size={SETTINGS_ROW_ICON_SIZE}
        color={colors.accent}
      />
    ) : (
      rightIcon
    ))

  return (
    <Pressable
      onPressIn={action ? () => setHovering(true) : () => {}}
      onPressOut={action ? () => setHovering(false) : () => {}}
      onPress={action ? action : undefined}
      {...testProps(title)}
      {...(disclosureExpanded === undefined
        ? {}
        : {
            accessibilityRole: "button" as const,
            accessibilityState: { expanded: disclosureExpanded },
          })}
    >
      <View style={styles.container}>
        <View style={styles.internalContainer}>
          {LeftIcon}
          <View style={styles.textContainer}>
            <View style={styles.sidetoside}>
              <Text type="p3" numberOfLines={1} ellipsizeMode="tail" style={styles.title}>
                {title}
              </Text>
              {extraComponentBesideTitle}
            </View>
            {subtitle && (
              <Text
                type={subtitleShorter ? "p4" : "p3"}
                ellipsizeMode="tail"
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            )}
          </View>
        </View>
        {badge ? <SettingsBadge label={badge} /> : null}
        <Pressable
          onPress={rightIconAction ? rightIconAction : undefined}
          hitSlop={rightIconHitSlop}
          {...testProps(title + "-right")}
        >
          <View style={styles.rightActionTouchArea}>{RightIcon}</View>
        </Pressable>
      </View>
    </Pressable>
  )
}

/** The icon box is 16; the slop keeps the old ~50dp target without growing the 48 row. */
const rightIconHitSlop = { top: 16, bottom: 16, left: 14, right: 10 }

const useStyles = makeStyles(({ colors }, { hovering }: { hovering: boolean }) => ({
  // Figma: 48 tall, 14 top/bottom around a 20 line, content inset 14 left / 10 right.
  container: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 14,
    minHeight: 48,
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 10,
    backgroundColor: hovering ? colors.neutral : undefined,
  },
  placeholder: {
    minHeight: 48,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  rightActionTouchArea: {
    minWidth: SETTINGS_ROW_ICON_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  internalContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    columnGap: 14,
    minWidth: 0,
  },
  textContainer: {
    flex: 1,
    minWidth: 0,
  },
  sidetoside: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 8,
  },
  // Paragraph 3 in Figma is 14/20; the theme's p3 is 14/18.
  title: {
    flexShrink: 1,
    lineHeight: 20,
  },
}))
