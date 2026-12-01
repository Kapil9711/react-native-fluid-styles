import { useMemo, type DependencyList } from "react";
import { StyleSheet, useWindowDimensions } from "react-native";

import { getColumns, getDeviceType, getLayoutSize } from "../core/breakpoints";
import {
  fontScale,
  getShortSide,
  heightPercentage,
  moderateScale,
  moderateVerticalScale,
  scale,
  verticalScale,
  widthPercentage,
} from "../core/responsive";
import { createTokens } from "../core/tokens";
import type { NamedStyles, ResponsiveAPI } from "../types";

/**
 * React hook that subscribes to window dimension changes via `useWindowDimensions`
 * and returns a memoized {@link ResponsiveAPI} containing device flags, scaling helpers,
 * layout bounds, and dynamic design tokens.
 *
 * @example
 * ```tsx
 * function ProfileCard() {
 *   const { tokens, isTablet, wp } = useResponsive();
 *   return (
 *     <View style={{ padding: tokens.card.padding, width: isTablet ? wp(60) : wp(90) }}>
 *       <Text style={{ fontSize: tokens.font.lg }}>Hello</Text>
 *     </View>
 *   );
 * }
 * ```
 */
export function useResponsive(): ResponsiveAPI {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const deviceType = getDeviceType(width, height);
    const layoutSize = getLayoutSize(width);
    // Use the shorter viewport dimension for base scale calculations so rotating
    // a phone into landscape does not inflate typography or component sizing.
    const shortSide = getShortSide(width, height);

    const ms = (size: number, factor = 0.25) =>
      moderateScale(size, factor, shortSide);

    const vs = (size: number) => verticalScale(size, height);

    const mvs = (size: number, factor = 0.25) =>
      moderateVerticalScale(size, factor, height);

    const fs = (size: number, factor?: number) =>
      fontScale(size, factor, shortSide);

    const r: Omit<ResponsiveAPI, "tokens"> = {
      width,
      height,

      isLandscape: width > height,
      isPortrait: height >= width,

      deviceType,
      layoutSize,

      isSmallPhone: deviceType === "small-phone",
      isPhone: deviceType === "phone",
      isFold: deviceType === "fold",
      isTablet: deviceType === "tablet",

      isCompact: layoutSize === "compact",
      isMedium: layoutSize === "medium",
      isExpanded: layoutSize === "expanded",

      columns: getColumns(width),

      scale: (size) => scale(size, shortSide),
      vs,
      ms,
      mvs,
      fs,
      wp: (percent) => widthPercentage(percent, width),
      hp: (percent) => heightPercentage(percent, height),

      maxContentWidth: Math.max(0, Math.min(width - ms(32), 1200)),
      maxFormWidth: Math.max(0, Math.min(width - ms(32), 560)),
    };

    return {
      ...r,
      tokens: createTokens(r),
    };
  }, [width, height]);
}

/**
 * React hook that builds and memoizes a `StyleSheet` using the current {@link ResponsiveAPI}.
 *
 * **Note:** If your `createStyles` callback depends on component props or state, pass them in
 * `deps` (or prefer `const r = useResponsive()` with your own `useMemo(..., [r, ...deps])`)
 * so styles do not become stale across renders.
 *
 * @param createStyles - Factory receiving the current {@link ResponsiveAPI} and returning named styles.
 * @param deps - Optional dependency list for values captured by `createStyles`.
 */
export function useResponsiveStyles<T extends NamedStyles<T>>(
  createStyles: (r: ResponsiveAPI) => T,
  deps: DependencyList = [],
): T {
  const r = useResponsive();

  return useMemo(() => StyleSheet.create(createStyles(r)), [r, ...deps]);
}
