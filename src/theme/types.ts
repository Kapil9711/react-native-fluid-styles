import type { ReactNode } from "react";
import type { ImageStyle, TextStyle, ViewStyle } from "react-native";
import type { ResponsiveAPI, ResponsiveTokens } from "../types";

/** Resolved color scheme mode. */
export type ColorScheme = "light" | "dark";

/** User-configurable color scheme preference (`"system"` follows the OS setting). */
export type ColorSchemeSetting = ColorScheme | "system";

/** Any valid React Native style object. */
export type RNStyle = ViewStyle | TextStyle | ImageStyle;

/**
 * Base color palette and neutral scale shared across themes.
 */
export interface GeneralColors {
  transparent: string;
  black: string;
  white: string;
  red: string;
  blue: string;
  green: string;
  orange: string;
  purple: string;
  neutral50: string;
  neutral100: string;
  neutral200: string;
  neutral300: string;
  neutral400: string;
  neutral600: string;
  neutral650: string;
  neutral700: string;
  neutral800: string;
  neutral900: string;
  neutral1000: string;
  neutral1100: string;
  neutral1200: string;
}

/**
 * Mode-dependent surface, text, and border colors.
 */
export interface SemanticThemeColors {
  /** Primary body text color. */
  text: string;
  /** Secondary / muted text color. */
  textMuted: string;
  /** Root screen background color. */
  background: string;
  /** Elevated surface / card background color. */
  surface: string;
  /** Default border / hairline color. */
  border: string;
}

/**
 * Semantic / brand intent colors.
 */
export interface ContextualColors {
  primary: string;
  secondary: string;
  accent: string;
  success: string;
  danger: string;
  warning: string;
  info: string;
}

/**
 * Augmentable interface for app-specific custom color tokens.
 *
 * @example
 * ```ts
 * declare module "react-native-fluid-styles" {
 *   interface CustomThemeColors {
 *     brandGold?: string;
 *   }
 * }
 * ```
 */
export interface CustomThemeColors {}

/**
 * Complete theme color palette combining general, semantic, contextual, and custom colors.
 */
export type ThemeColors = GeneralColors &
  SemanticThemeColors &
  ContextualColors &
  CustomThemeColors;

/**
 * Partial color overrides accepted when creating, extending, or updating a theme.
 */
export type ThemeColorOverrides<
  TExtra extends Record<string, string> = Record<never, never>,
> = Partial<ThemeColors> & Partial<TExtra>;

/**
 * Numeric spacing map (`0`–`5`) derived from responsive fluid tokens.
 */
export type ThemeSpacingScale = {
  0: number;
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
};

/**
 * Spacer utility key names (e.g. `m0`, `mt3`, `px4`, `g2`).
 */
export type SpacerPrefix = "m" | "p";
export type SpacerDirection = "" | "x" | "y" | "l" | "r" | "t" | "b";
export type SpacerStep = 0 | 1 | 2 | 3 | 4 | 5;
export type SpacerStyleKey =
  | `${SpacerPrefix}${SpacerDirection}${SpacerStep}`
  | `g${SpacerStep}`;

/**
 * Dictionary of fluid margin, padding, and gap utility styles.
 */
export type SpacerStyles = Record<SpacerStyleKey, ViewStyle>;

/**
 * 12-column grid keys (`col1` through `col12`).
 */
export type ColumnSize = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type ColStyles = Record<`col${ColumnSize}`, ViewStyle>;

/**
 * Pre-configured component styles powered by {@link ThemeColors} and {@link ResponsiveTokens}.
 */
export interface CoreComponentStyles {
  Text: TextStyle;
  Bg: ViewStyle;
  H1: TextStyle;
  H2: TextStyle;
  H3: TextStyle;
  H4: TextStyle;
  H5: TextStyle;
  H6: TextStyle;
  Lead: TextStyle;
  Link: TextStyle;
  TextInput: TextStyle;
  Button: ViewStyle;
  ButtonDefault: ViewStyle;
  ButtonDefaultText: TextStyle;
  ButtonPrimary: ViewStyle;
  ButtonPrimaryText: TextStyle;
  Card: ViewStyle;
  CardText: TextStyle;
  CardDefault: ViewStyle;
  Label: ViewStyle;
  LabelText: TextStyle;
  Tag: ViewStyle;
  TagText: TextStyle;
  Code: TextStyle;
}

/**
 * Layout, alignment, typography modifier, and spacer helper styles.
 */
export interface HelperStyles extends SpacerStyles {
  background: {
    background: ViewStyle;
    surface: ViewStyle;
    primary: ViewStyle;
    secondary: ViewStyle;
    accent: ViewStyle;
    success: ViewStyle;
    danger: ViewStyle;
    warning: ViewStyle;
    info: ViewStyle;
    white: ViewStyle;
    neutral: ViewStyle;
    transparent: ViewStyle;
  };
  text: {
    default: TextStyle;
    white: TextStyle;
    black: TextStyle;
    muted: TextStyle;
    primary: TextStyle;
    secondary: TextStyle;
    accent: TextStyle;
    danger: TextStyle;
    warning: TextStyle;
    success: TextStyle;
    info: TextStyle;
    strong: TextStyle;
    underline: TextStyle;
    strike: TextStyle;
    small: TextStyle;
    center: TextStyle;
    left: TextStyle;
    right: TextStyle;
  };
  row: ViewStyle;
  col: ColStyles & {
    auto: ViewStyle;
    grow: ViewStyle;
  };
  justifyContent: {
    start: ViewStyle;
    center: ViewStyle;
    spaceBetween: ViewStyle;
    spaceAround: ViewStyle;
    spaceEvenly: ViewStyle;
  };
  alignItems: {
    start: ViewStyle;
    end: ViewStyle;
    center: ViewStyle;
    stretch: ViewStyle;
    baseline: ViewStyle;
  };
  container: {
    flex: ViewStyle;
    center: ViewStyle;
  };
}

/**
 * Combined core component styles and helper utility styles exposed on `theme.styles`.
 */
export type ThemeStyles = CoreComponentStyles & HelperStyles;

/**
 * Context passed to a theme's optional `styleOverrides` builder.
 */
export interface ThemeStyleBuilderContext<
  TColors extends ThemeColors = ThemeColors,
> {
  colors: TColors;
  tokens: ResponsiveTokens;
  responsive: ResponsiveAPI;
  scheme: ColorScheme;
  fontFamily?: string;
}

/**
 * Optional per-theme style overrides merged onto the generated fluid styles.
 */
export type ThemeStyleOverrides<TColors extends ThemeColors = ThemeColors> =
  | Partial<Record<keyof CoreComponentStyles, RNStyle>>
  | ((
      ctx: ThemeStyleBuilderContext<TColors>,
    ) => Partial<Record<keyof CoreComponentStyles, RNStyle>>);

/**
 * Declarative theme blueprint stored in the theme registry and resolved
 * against the active window dimensions at runtime.
 */
export interface ThemeDefinition<TColors extends ThemeColors = ThemeColors> {
  /** Theme family name (e.g. `"default"`, `"cyberpunk"`). */
  name: string;
  /** Color scheme variant (`"light"` or `"dark"`). */
  scheme: ColorScheme;
  /** Resolved color palette for this theme variant. */
  colors: TColors;
  /** Optional default font family applied to text and input styles. */
  fontFamily?: string;
  /** Optional overrides for core component styles. */
  styleOverrides?: ThemeStyleOverrides<TColors>;
}

/**
 * Options accepted by {@link createTheme}.
 */
export interface CreateThemeOptions<
  TExtraColors extends Record<string, string> = Record<never, never>,
> {
  /** Theme family name (e.g. `"brand"`, `"cyberpunk"`). */
  name: string;
  /** Color scheme variant (`"light"` or `"dark"`). Defaults to `"light"`. */
  scheme?: ColorScheme;
  /** Partial overrides merged over the default light/dark palette, plus any extra keys. */
  colors?: ThemeColorOverrides<TExtraColors>;
  /** Optional default font family applied to text and input styles. */
  fontFamily?: string;
  /** Optional per-component style overrides. */
  styleOverrides?: ThemeStyleOverrides<ThemeColors & TExtraColors>;
}

/**
 * Options accepted by {@link extendTheme}.
 */
export interface ExtendThemeOptions<
  TBaseColors extends ThemeColors = ThemeColors,
  TExtraColors extends Record<string, string> = Record<never, never>,
> {
  /** Optional new theme family name (defaults to the base theme's name). */
  name?: string;
  /** Optional new color scheme variant (defaults to the base theme's scheme). */
  scheme?: ColorScheme;
  /** Partial color overrides merged over the base theme's colors. */
  colors?: Partial<TBaseColors> & Partial<TExtraColors>;
  /** Optional font family override (pass `undefined` to inherit base fontFamily). */
  fontFamily?: string;
  /** Optional per-component style overrides composed after the base theme's overrides. */
  styleOverrides?: ThemeStyleOverrides<TBaseColors & TExtraColors>;
}

/**
 * Live, responsive theme object produced by combining a {@link ThemeDefinition}
 * with the current {@link ResponsiveAPI} dimensions and tokens.
 */
export interface FluidTheme<TColors extends ThemeColors = ThemeColors> {
  /** Active theme family name. */
  name: string;
  /** Active color scheme (`"light"` or `"dark"`). */
  scheme: ColorScheme;
  /** Registry key (`"${name}.${scheme}"`). */
  key: string;
  /** `true` when `scheme === "dark"`. */
  isDark: boolean;
  /** `true` when `scheme === "light"`. */
  isLight: boolean;
  /** Active color palette (including any runtime updates). */
  colors: TColors;
  /** Optional configured font family. */
  fontFamily?: string;
  /** Fluid spacing scale (`0`–`5`) tied to `tokens.spacing`. */
  spacing: ThemeSpacingScale;
  /** Pre-built component and utility styles scaled via `tokens`. */
  styles: ThemeStyles;
  /** Current responsive tokens (`font`, `spacing`, `padding`, `radius`, `button`, etc.). */
  tokens: ResponsiveTokens;
  /** Full {@link ResponsiveAPI} for the current window dimensions. */
  responsive: ResponsiveAPI;
}

/**
 * Target selector for runtime theme color updates or resets.
 */
export interface ThemeTarget {
  /** Theme family name (defaults to the currently active theme). */
  name?: string;
  /**
   * Color scheme variant (defaults to the currently active scheme).
   * Pass `"all"` to update or reset both `"light"` and `"dark"` variants together.
   */
  scheme?: ColorScheme | "all";
}

/**
 * Value exposed by {@link useTheme}.
 */
export interface ThemeContextValue {
  /** Current resolved {@link FluidTheme} connected to responsive fluid tokens. */
  theme: FluidTheme;
  /** Active theme family name. */
  themeName: string;
  /** Resolved active color scheme (`"light"` or `"dark"`). */
  colorScheme: ColorScheme;
  /** Active color scheme preference (`"light"`, `"dark"`, or `"system"`). */
  colorSchemeSetting: ColorSchemeSetting;
  /** Keys of all currently registered themes (e.g. `["default.light", "default.dark"]`). */
  availableThemes: string[];
  /** Switch to a registered theme by family name (or `"name.scheme"` key). */
  setTheme: (name: string) => void;
  /** Change the color scheme preference (`"light"`, `"dark"`, or `"system"`). */
  setColorScheme: (scheme: ColorSchemeSetting) => void;
  /** Toggle between `"light"` and `"dark"` color schemes. */
  toggleColorScheme: () => void;
  /**
   * Register a new theme or replace an existing one at runtime.
   * Pass `{ activate: true }` to switch to it immediately.
   */
  registerTheme: <TColors extends ThemeColors>(
    definition: ThemeDefinition<TColors>,
    options?: { activate?: boolean },
  ) => void;
  /** Batch-register multiple theme definitions at runtime. */
  registerThemes: (definitions: ThemeDefinition[]) => void;
  /**
   * Merge color overrides into the active theme (or a targeted `name`/`scheme`)
   * at runtime — useful for live accent pickers and dynamic branding.
   */
  updateThemeColors: (
    colors: Partial<ThemeColors> & Record<string, string>,
    target?: ThemeTarget,
  ) => void;
  /**
   * Clear runtime color overrides for the active theme (or a targeted `name`/`scheme`).
   */
  resetThemeColors: (target?: ThemeTarget) => void;
}

/**
 * Props accepted by {@link ThemeProvider}.
 */
export interface ThemeProviderProps {
  children: ReactNode;
  /**
   * Initial or custom themes to register alongside the built-in default light/dark themes.
   * Accepts an array of {@link ThemeDefinition} objects or a keyed map (`{ "brand.light": ... }`).
   */
  themes?: ThemeDefinition[] | Record<string, ThemeDefinition>;
  /** Initial active theme family name. Defaults to `"default"`. */
  initialTheme?: string;
  /** Initial color scheme preference (`"light"`, `"dark"`, or `"system"`). Defaults to `"system"`. */
  colorScheme?: ColorSchemeSetting;
  /** Fallback scheme when `colorScheme === "system"` and the OS returns null/unspecified. Defaults to `"light"`. */
  defaultColorScheme?: ColorScheme;
  /** Optional callback fired whenever the active theme name changes. */
  onThemeChange?: (themeName: string, resolvedScheme: ColorScheme) => void;
  /** Optional callback fired whenever the color scheme setting changes. */
  onColorSchemeChange?: (setting: ColorSchemeSetting) => void;
}
