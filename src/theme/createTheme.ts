import type { ResponsiveAPI } from "../types";
import { defaultDarkColors, defaultLightColors } from "./palettes";
import { createThemeStyles } from "./styles";
import type {
  ColorScheme,
  CoreComponentStyles,
  CreateThemeOptions,
  ExtendThemeOptions,
  FluidTheme,
  RNStyle,
  ThemeColorOverrides,
  ThemeColors,
  ThemeDefinition,
  ThemeStyleBuilderContext,
  ThemeStyleOverrides,
} from "./types";

/**
 * Computes the canonical registry key (`"${name}.${scheme}"`) for a theme.
 */
export function getThemeKey(name: string, scheme: ColorScheme): string {
  return `${name}.${scheme}`;
}

/**
 * Merges partial color overrides onto a base {@link ThemeColors} palette,
 * ignoring `undefined` values so partial updates remain safe.
 */
export function mergeThemeColors<
  TBase extends ThemeColors,
  TOverrides extends object = Record<never, never>,
>(base: TBase, overrides?: TOverrides): TBase & TOverrides {
  if (!overrides) {
    return { ...base } as TBase & TOverrides;
  }

  const merged: Record<string, string> = {
    ...(base as unknown as Record<string, string>),
  };
  for (const [key, value] of Object.entries(overrides)) {
    if (typeof value === "string") {
      merged[key] = value;
    }
  }

  return merged as TBase & TOverrides;
}

function composeStyleOverrides<TColors extends ThemeColors>(
  base?: ThemeStyleOverrides<TColors>,
  next?: ThemeStyleOverrides<TColors>,
): ThemeStyleOverrides<TColors> | undefined {
  if (!base) return next;
  if (!next) return base;

  return (ctx: ThemeStyleBuilderContext<TColors>) => {
    const baseResolved = typeof base === "function" ? base(ctx) : base;
    const nextResolved = typeof next === "function" ? next(ctx) : next;
    const merged: Partial<Record<keyof CoreComponentStyles, RNStyle>> = {
      ...baseResolved,
    };

    for (const key of Object.keys(
      nextResolved,
    ) as (keyof CoreComponentStyles)[]) {
      const nextStyle = nextResolved[key];
      const prevStyle = merged[key];
      if (nextStyle) {
        merged[key] = prevStyle ? { ...prevStyle, ...nextStyle } : nextStyle;
      }
    }

    return merged;
  };
}

/**
 * Creates a complete {@link ThemeDefinition} by merging partial color overrides
 * onto the built-in light or dark palette.
 *
 * @example
 * ```ts
 * const cyberpunkDark = createTheme({
 *   name: "cyberpunk",
 *   scheme: "dark",
 *   colors: {
 *     primary: "#ff003c",
 *     accent: "#00fff9",
 *     background: "#0d0208",
 *     text: "#00ff41",
 *   },
 * });
 * ```
 */
export function createTheme<
  TExtraColors extends Record<string, string> = Record<never, never>,
>(
  options: CreateThemeOptions<TExtraColors>,
): ThemeDefinition<ThemeColors & TExtraColors> {
  const scheme: ColorScheme = options.scheme ?? "light";
  const baseColors =
    scheme === "dark" ? defaultDarkColors : defaultLightColors;

  return {
    name: options.name,
    scheme,
    colors: mergeThemeColors(baseColors, options.colors) as ThemeColors &
      TExtraColors,
    fontFamily: options.fontFamily,
    styleOverrides: options.styleOverrides,
  };
}

/**
 * Derives a new {@link ThemeDefinition} from an existing theme, merging colors
 * and composing optional `styleOverrides` without duplicating boilerplate.
 *
 * @example
 * ```ts
 * const midnightTheme = extendTheme(defaultDarkTheme, {
 *   name: "midnight",
 *   colors: {
 *     primary: "#38bdf8",
 *     background: "#020617",
 *     surface: "#0f172a",
 *   },
 * });
 * ```
 */
export function extendTheme<
  TBaseColors extends ThemeColors,
  TExtraColors extends Record<string, string> = Record<never, never>,
>(
  base: ThemeDefinition<TBaseColors>,
  overrides: ExtendThemeOptions<TBaseColors, TExtraColors>,
): ThemeDefinition<TBaseColors & TExtraColors> {
  const composedOverrides = composeStyleOverrides(
    base.styleOverrides as ThemeStyleOverrides<TBaseColors & TExtraColors>,
    overrides.styleOverrides,
  );

  return {
    name: overrides.name ?? base.name,
    scheme: overrides.scheme ?? base.scheme,
    colors: mergeThemeColors(base.colors, overrides.colors) as TBaseColors &
      TExtraColors,
    fontFamily:
      overrides.fontFamily !== undefined
        ? overrides.fontFamily
        : base.fontFamily,
    styleOverrides: composedOverrides,
  };
}

/**
 * Convenience helper to create both `"light"` and `"dark"` {@link ThemeDefinition}
 * variants for a theme family in a single call.
 *
 * @example
 * ```ts
 * const oceanThemes = createThemePair({
 *   name: "ocean",
 *   shared: { primary: "#0284c7", accent: "#38bdf8" },
 *   light: { background: "#f0f9ff" },
 *   dark: { background: "#082f49", surface: "#0c4a6e" },
 * });
 * ```
 */
export function createThemePair<
  TExtraColors extends Record<string, string> = Record<never, never>,
>(options: {
  name: string;
  shared?: ThemeColorOverrides<TExtraColors>;
  light?: ThemeColorOverrides<TExtraColors>;
  dark?: ThemeColorOverrides<TExtraColors>;
  fontFamily?: string;
  styleOverrides?: ThemeStyleOverrides<ThemeColors & TExtraColors>;
}): [
  ThemeDefinition<ThemeColors & TExtraColors>,
  ThemeDefinition<ThemeColors & TExtraColors>,
] {
  return [
    createTheme({
      name: options.name,
      scheme: "light",
      colors: { ...options.shared, ...options.light } as ThemeColorOverrides<TExtraColors>,
      fontFamily: options.fontFamily,
      styleOverrides: options.styleOverrides,
    }),
    createTheme({
      name: options.name,
      scheme: "dark",
      colors: { ...options.shared, ...options.dark } as ThemeColorOverrides<TExtraColors>,
      fontFamily: options.fontFamily,
      styleOverrides: options.styleOverrides,
    }),
  ];
}

/**
 * Builds a live, dimension-aware {@link FluidTheme} from a {@link ThemeDefinition}
 * and a {@link ResponsiveAPI} instance. Useful for non-React utilities, tests, or
 * server/static style generation.
 */
export function buildFluidTheme<TColors extends ThemeColors>(
  definition: ThemeDefinition<TColors>,
  responsive: ResponsiveAPI,
  colorOverrides?: Partial<TColors>,
): FluidTheme<TColors> {
  const colors = colorOverrides
    ? mergeThemeColors(definition.colors, colorOverrides)
    : definition.colors;

  const { spacing, styles } = createThemeStyles({
    colors,
    tokens: responsive.tokens,
    responsive,
    scheme: definition.scheme,
    fontFamily: definition.fontFamily,
    styleOverrides: definition.styleOverrides,
  });

  return {
    name: definition.name,
    scheme: definition.scheme,
    key: getThemeKey(definition.name, definition.scheme),
    isDark: definition.scheme === "dark",
    isLight: definition.scheme === "light",
    colors,
    fontFamily: definition.fontFamily,
    spacing,
    styles,
    tokens: responsive.tokens,
    responsive,
  };
}
