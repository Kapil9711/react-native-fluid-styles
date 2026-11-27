import type { GeneralColors, ThemeColors, ThemeDefinition } from "./types";

/**
 * Built-in general color palette and neutral scale.
 */
export const defaultGeneralColors: GeneralColors = {
  transparent: "transparent",
  black: "#000000",
  white: "#ffffff",
  red: "#ef4444",
  blue: "#3b82f6",
  green: "#22c55e",
  orange: "#f97316",
  purple: "#7b2994",

  neutral50: "#f8f8f8",
  neutral100: "#F1F1F1",
  neutral200: "#E0E0E0",
  neutral300: "#999999",
  neutral400: "#6E6E6E",
  neutral600: "#3F3F3F",
  neutral650: "#363636",
  neutral700: "#2F2F2F",
  neutral800: "#292929",
  neutral900: "#232323",
  neutral1000: "#1D1D1D",
  neutral1100: "#131313",
  neutral1200: "#030203",
};

/**
 * Default light color palette.
 */
export const defaultLightColors: ThemeColors = {
  ...defaultGeneralColors,
  text: defaultGeneralColors.black,
  textMuted: defaultGeneralColors.neutral400,
  background: defaultGeneralColors.white,
  surface: defaultGeneralColors.neutral50,
  border: defaultGeneralColors.neutral200,
  primary: defaultGeneralColors.purple,
  secondary: "#602e71",
  accent: "#87499c",
  success: defaultGeneralColors.green,
  danger: defaultGeneralColors.red,
  warning: defaultGeneralColors.orange,
  info: defaultGeneralColors.blue,
};

/**
 * Default dark color palette.
 */
export const defaultDarkColors: ThemeColors = {
  ...defaultGeneralColors,
  text: defaultGeneralColors.white,
  textMuted: defaultGeneralColors.neutral300,
  background: defaultGeneralColors.neutral1200,
  surface: defaultGeneralColors.neutral1100,
  border: defaultGeneralColors.neutral900,
  primary: defaultGeneralColors.purple,
  secondary: "#602e71",
  accent: "#87499c",
  success: defaultGeneralColors.green,
  danger: defaultGeneralColors.red,
  warning: defaultGeneralColors.orange,
  info: defaultGeneralColors.blue,
};

/**
 * Built-in `"default"` light theme definition.
 */
export const defaultLightTheme: ThemeDefinition = {
  name: "default",
  scheme: "light",
  colors: defaultLightColors,
};

/**
 * Built-in `"default"` dark theme definition.
 */
export const defaultDarkTheme: ThemeDefinition = {
  name: "default",
  scheme: "dark",
  colors: defaultDarkColors,
};

/**
 * Built-in theme registry keyed by `"${name}.${scheme}"`.
 */
export const defaultThemes: Record<string, ThemeDefinition> = {
  "default.light": defaultLightTheme,
  "default.dark": defaultDarkTheme,
};
