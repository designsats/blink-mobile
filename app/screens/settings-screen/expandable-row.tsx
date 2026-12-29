import React, { useState } from "react"
import { LayoutChangeEvent, View } from "react-native"
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"

import { Divider, makeStyles, useTheme } from "@rn-vui/themed"

import { GaloyIcon, IconNamesType } from "@app/components/atomic/galoy-icon"

import { SETTINGS_ROW_ICON_SIZE, SettingsRow } from "./row"

const EXPAND_DURATION_MS = 120

type Props = {
  title: string
  leftGaloyIcon?: IconNamesType | React.ReactElement
  badge?: string
  /** Rows shown in place under the toggle. Each one may return null to hide itself. */
  items: React.FC[]
}

/**
 * A settings row whose only destination is more settings rows: it opens them in place,
 * on an inset inside the same group card, instead of pushing a screen. Tapping it again
 * closes them. Hidden rows leave the accessibility tree on both platforms.
 */
export const SettingsExpandableRow: React.FC<Props> = ({
  title,
  leftGaloyIcon,
  badge,
  items,
}) => {
  const styles = useStyles()
  const {
    theme: { colors },
  } = useTheme()
  const reducedMotion = useReducedMotion()
  const [expanded, setExpanded] = useState(false)
  const [contentHeight, setContentHeight] = useState(0)
  const progress = useSharedValue(0)

  /** Same null filter as SettingsGroup, so a hidden child leaves no divider behind. */
  const visibleItems = items.filter((Item) => Item({}) !== null)

  const blockStyle = useAnimatedStyle(
    () => ({ height: progress.value * contentHeight }),
    [contentHeight],
  )
  const caretStyle = useAnimatedStyle(
    () => ({ transform: [{ rotate: `${progress.value * 90}deg` }] }),
    [],
  )

  if (visibleItems.length === 0) return null

  const toggle = () => {
    const next = !expanded
    setExpanded(next)
    progress.value = reducedMotion
      ? Number(next)
      : withTiming(Number(next), {
          duration: EXPAND_DURATION_MS,
          easing: Easing.out(Easing.ease),
        })
  }

  const onContentLayout = (event: LayoutChangeEvent) =>
    setContentHeight(event.nativeEvent.layout.height)

  return (
    <View>
      <SettingsRow
        title={title}
        leftGaloyIcon={leftGaloyIcon}
        badge={badge}
        action={toggle}
        disclosureExpanded={expanded}
        rightIcon={
          <Animated.View style={caretStyle}>
            <GaloyIcon
              name="caret-right"
              size={SETTINGS_ROW_ICON_SIZE}
              color={colors.accent}
            />
          </Animated.View>
        }
      />
      <Animated.View
        style={[styles.block, blockStyle]}
        pointerEvents={expanded ? "auto" : "none"}
        accessibilityElementsHidden={!expanded}
        importantForAccessibility={expanded ? "auto" : "no-hide-descendants"}
      >
        <View style={styles.items} onLayout={onContentLayout}>
          {visibleItems.map((Item, index) => (
            <View key={index}>
              <Item />
              {index < visibleItems.length - 1 && (
                <Divider color={colors.neutral} style={styles.divider} />
              )}
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  )
}

const useStyles = makeStyles(({ colors }) => ({
  // Figma's grey6 inset, full-bleed inside the group card.
  block: {
    overflow: "hidden",
    backgroundColor: colors.surfacePressed,
  },
  // Absolute so the clipped block can still measure the rows at their full height.
  items: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  divider: {
    marginHorizontal: 14,
  },
}))
