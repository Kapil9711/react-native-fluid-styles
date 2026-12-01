import type { ImageStyle, TextStyle, ViewStyle } from "react-native";
import type { DeviceType, LayoutSize } from "./core/breakpoints";

/**
 * Dictionary of named React Native style objects accepted by {@link useResponsiveStyles}.
 */
export type NamedStyles<T> = {
  [P in keyof T]: ViewStyle | TextStyle | ImageStyle;
};

/**
 * Responsive design tokens generated from the current screen dimensions and device class.
 *
 * All numeric values are rounded to whole pixels and automatically calibrated across
 * small phones, phones, foldables, and tablets.
 */
export interface ResponsiveTokens {
  /** Typography font sizes (base sizes 12–56, scaled with `fs`, 1.12x on foldables, 1.25x on tablets). */
  font: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    "2xl": number;
    "3xl": number;
    "4xl": number;
    "5xl": number;
    "6xl": number;
  };
  /** General layout spacing scale (base sizes 4–40, scaled with `ms` and 1.25x on tablets). */
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    "2xl": number;
    "3xl": number;
    "4xl": number;
  };
  /** Container padding scale (base sizes 4–32, scaled with `ms` and 1.25x on tablets). */
  padding: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    "2xl": number;
    "3xl": number;
  };
  /** Margin scale (base sizes 4–52, scaled with `ms` and 1.25x on tablets). */
  margin: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    "2xl": number;
    "3xl": number;
    "4xl": number;
    "5xl": number;
  };
  /** Border radius scale (base sizes 4–28 plus `full: 999`, scaled with `ms` and 1.15x on tablets). */
  radius: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    "2xl": number;
    full: number;
  };
  /** Icon dimension scale (base sizes 12–40, scaled with `ms` and 1.2x on tablets). */
  icon: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    "2xl": number;
  };
  /** Button height scale (base sizes 40–64, scaled with `vs` and 1.15x on tablets). */
  button: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  /** Text input height scale (base sizes 40–64, scaled with `vs` and 1.15x on tablets). */
  input: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  /** Circular/square avatar size scale (base sizes 32–120, scaled with `ms` and 1.2x on tablets). */
  avatar: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    "2xl": number;
  };
  /** Pre-configured card surface tokens. */
  card: {
    radius: number;
    padding: number;
  };
}

/**
 * Reactive responsive context returned by {@link useResponsive}.
 */
export interface ResponsiveAPI {
  /** Current window width in density-independent pixels (dp). */
  width: number;
  /** Current window height in density-independent pixels (dp). */
  height: number;
  /** `true` when `width > height`. */
  isLandscape: boolean;
  /** `true` when `height >= width`. */
  isPortrait: boolean;
  /** Device form-factor bucket derived from window width. */
  deviceType: DeviceType;
  /** Material-inspired layout width class (`compact`, `medium`, or `expanded`). */
  layoutSize: LayoutSize;
  /** `true` when `deviceType === "small-phone"` (`width <= 360`). */
  isSmallPhone: boolean;
  /** `true` when `deviceType === "phone"` (`360 < width < 600`). */
  isPhone: boolean;
  /** `true` when `deviceType === "fold"` (`600 <= width < 768`). */
  isFold: boolean;
  /** `true` when `deviceType === "tablet"` (`width >= 768`). */
  isTablet: boolean;
  /** `true` when `layoutSize === "compact"` (`width < 600`). */
  isCompact: boolean;
  /** `true` when `layoutSize === "medium"` (`600 <= width < 900`). */
  isMedium: boolean;
  /** `true` when `layoutSize === "expanded"` (`width >= 900`). */
  isExpanded: boolean;
  /** Recommended grid column count (1 to 4) for the current window width. */
  columns: number;
  /** Linearly scales `size` relative to {@link BASE_WIDTH} (clamped to 320–420dp). */
  scale: (size: number) => number;
  /** Linearly scales `size` vertically relative to {@link BASE_HEIGHT} (clamped to 568–932dp). */
  vs: (size: number) => number;
  /** Moderately scales `size` horizontally with an optional damping `factor` (default `0.25`). */
  ms: (size: number, factor?: number) => number;
  /** Moderately scales `size` vertically with an optional damping `factor` (default `0.25`). */
  mvs: (size: number, factor?: number) => number;
  /** Balanced font scaling with stronger small-screen reduction and a readability floor. */
  fs: (size: number, factor?: number) => number;
  /** Converts a width percentage (`0–100`) to pixel-rounded dp for the current window width. */
  wp: (percent: number) => number;
  /** Converts a height percentage (`0–100`) to pixel-rounded dp for the current window height. */
  hp: (percent: number) => number;
  /** Recommended maximum content container width (`min(width - ms(32), 1200)`). */
  maxContentWidth: number;
  /** Recommended maximum form container width (`min(width - ms(32), 560)`). */
  maxFormWidth: number;
  /** Dynamic design tokens calibrated for the current screen dimensions and device type. */
  tokens: ResponsiveTokens;
}
