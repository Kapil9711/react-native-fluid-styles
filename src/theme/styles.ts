import { StyleSheet, type ViewStyle } from "react-native";
import type { ResponsiveAPI, ResponsiveTokens } from "../types";
import type {
  ColorScheme,
  ColStyles,
  ColumnSize,
  CoreComponentStyles,
  HelperStyles,
  RNStyle,
  SpacerDirection,
  SpacerPrefix,
  SpacerStep,
  SpacerStyleKey,
  SpacerStyles,
  ThemeColors,
  ThemeSpacingScale,
  ThemeStyleOverrides,
  ThemeStyles,
} from "./types";

/**
 * Derives the 0–5 numeric spacing scale from responsive {@link ResponsiveTokens}.
 */
export function createThemeSpacingScale(
  tokens: ResponsiveTokens,
): ThemeSpacingScale {
  return {
    0: 0,
    1: tokens.spacing.xs,
    2: tokens.spacing.sm,
    3: tokens.spacing.md,
    4: tokens.spacing.lg,
    5: tokens.spacing["3xl"],
  };
}

function generateSpacerStyles(spacing: ThemeSpacingScale): SpacerStyles {
  const tags: Record<SpacerPrefix, "margin" | "padding"> = {
    m: "margin",
    p: "padding",
  };
  const directions: Record<
    Exclude<SpacerDirection, "">,
    "Horizontal" | "Vertical" | "Left" | "Right" | "Top" | "Bottom"
  > = {
    x: "Horizontal",
    y: "Vertical",
    l: "Left",
    r: "Right",
    t: "Top",
    b: "Bottom",
  };
  const steps: SpacerStep[] = [0, 1, 2, 3, 4, 5];
  const raw: Record<string, ViewStyle> = {};

  for (const tag of Object.keys(tags) as SpacerPrefix[]) {
    const tagName = tags[tag];

    for (const dir of Object.keys(directions) as Exclude<
      SpacerDirection,
      ""
    >[]) {
      const dirName = directions[dir];
      for (const step of steps) {
        raw[`${tag}${dir}${step}`] = {
          [`${tagName}${dirName}`]: spacing[step],
        };
      }
    }

    for (const step of steps) {
      raw[`${tag}${step}`] = {
        [tagName]: spacing[step],
      };
    }
  }

  for (const step of steps) {
    raw[`g${step}`] = { gap: spacing[step] };
  }

  return StyleSheet.create(raw as Record<SpacerStyleKey, ViewStyle>);
}

function generateColStyles(): ColStyles {
  const raw: Record<string, ViewStyle> = {};

  for (let i = 1; i <= 12; i++) {
    raw[`col${i as ColumnSize}`] = {
      flex: 0,
      width: `${(i / 12) * 100}%`,
    };
  }

  return raw as ColStyles;
}

/**
 * Generates responsive {@link ThemeStyles} by connecting a theme's colors and
 * optional font/style overrides with {@link ResponsiveTokens}.
 */
export function createThemeStyles<TColors extends ThemeColors>(options: {
  colors: TColors;
  tokens: ResponsiveTokens;
  responsive: ResponsiveAPI;
  scheme: ColorScheme;
  fontFamily?: string;
  styleOverrides?: ThemeStyleOverrides<TColors>;
}): { spacing: ThemeSpacingScale; styles: ThemeStyles } {
  const { colors, tokens, responsive, scheme, fontFamily, styleOverrides } =
    options;
  const spacing = createThemeSpacingScale(tokens);
  const fontProp = fontFamily ? { fontFamily } : {};

  const baseCoreStyles: CoreComponentStyles = {
    Text: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font.md,
      lineHeight: Math.round(tokens.font.md * 1.4),
    },
    Bg: {
      backgroundColor: colors.background,
    },
    H1: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font["4xl"],
      lineHeight: Math.round(tokens.font["4xl"] * 1.18),
      letterSpacing: -0.5,
      fontWeight: "600",
    },
    H2: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font["3xl"],
      lineHeight: Math.round(tokens.font["3xl"] * 1.2),
      letterSpacing: -0.4,
      fontWeight: "600",
    },
    H3: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font["2xl"],
      lineHeight: Math.round(tokens.font["2xl"] * 1.25),
      letterSpacing: -0.25,
      fontWeight: "600",
    },
    H4: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font.xl,
      lineHeight: Math.round(tokens.font.xl * 1.3),
      fontWeight: "600",
    },
    H5: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font.lg,
      lineHeight: Math.round(tokens.font.lg * 1.35),
      fontWeight: "600",
    },
    H6: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font.md,
      lineHeight: Math.round(tokens.font.md * 1.4),
      fontWeight: "600",
    },
    Lead: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font.lg,
      lineHeight: Math.round(tokens.font.lg * 1.45),
      fontWeight: "300",
    },
    Link: {
      ...fontProp,
      color: colors.primary,
      fontSize: tokens.font.md,
      lineHeight: Math.round(tokens.font.md * 1.4),
      fontWeight: "400",
      textDecorationLine: "underline",
    },
    TextInput: {
      ...fontProp,
      color: colors.text,
      fontSize: tokens.font.md,
      minHeight: tokens.input.md,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: tokens.radius.lg,
      paddingVertical: tokens.padding.md,
      paddingHorizontal: tokens.padding.xl,
    },
    Button: {
      borderRadius: tokens.radius.full,
      minHeight: tokens.button.lg,
      width: "100%",
      paddingHorizontal: tokens.padding.xl,
      paddingVertical: tokens.padding.sm,
      gap: tokens.spacing.sm,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
    },
    ButtonDefault: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    ButtonDefaultText: {
      ...fontProp,
      color: colors.textMuted,
      fontWeight: "400",
      fontSize: tokens.font.md,
    },
    ButtonPrimary: {
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.primary,
    },
    ButtonPrimaryText: {
      ...fontProp,
      color: colors.white,
      fontWeight: "600",
      fontSize: tokens.font.md,
    },
    Card: {
      backgroundColor: colors.surface,
      borderRadius: tokens.card.radius,
      padding: tokens.card.padding,
      borderWidth: 1,
      borderColor: colors.border,
    },
    CardText: {
      ...fontProp,
      color: colors.textMuted,
      fontSize: tokens.font.md,
      lineHeight: Math.round(tokens.font.md * 1.45),
    },
    CardDefault: {
      backgroundColor: colors.background,
      borderRadius: tokens.card.radius,
      padding: tokens.card.padding,
    },
    Label: {
      paddingHorizontal: tokens.padding.md,
      paddingVertical: tokens.padding.xs,
      marginRight: tokens.margin.sm,
      alignSelf: "flex-start",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: tokens.radius.lg,
      backgroundColor: colors.primary,
      gap: tokens.spacing.xs,
      flexDirection: "row",
    },
    LabelText: {
      ...fontProp,
      fontSize: tokens.font.xs,
      color: colors.white,
      fontWeight: "500",
    },
    Tag: {
      paddingHorizontal: tokens.padding.md,
      paddingVertical: tokens.padding.xs,
      marginRight: tokens.margin.sm,
      alignSelf: "flex-start",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: tokens.radius.xs,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      gap: tokens.spacing.xs,
      flexDirection: "row",
    },
    TagText: {
      ...fontProp,
      fontSize: tokens.font.sm,
      color: colors.text,
      fontWeight: "700",
    },
    Code: {
      ...fontProp,
      fontSize: tokens.font.sm,
      lineHeight: Math.round(tokens.font.sm * 1.4),
      paddingVertical: tokens.padding.xs,
      paddingHorizontal: tokens.padding.sm,
      borderRadius: tokens.radius.sm,
      overflow: "hidden",
      backgroundColor:
        scheme === "dark" ? colors.surface : colors.neutral100,
      color: colors.textMuted,
    },
  };

  const resolvedOverrides =
    typeof styleOverrides === "function"
      ? styleOverrides({ colors, tokens, responsive, scheme, fontFamily })
      : styleOverrides;

  if (resolvedOverrides) {
    for (const key of Object.keys(
      resolvedOverrides,
    ) as (keyof CoreComponentStyles)[]) {
      const override = resolvedOverrides[key] as RNStyle | undefined;
      if (override) {
        (baseCoreStyles[key] as RNStyle) = {
          ...baseCoreStyles[key],
          ...override,
        };
      }
    }
  }

  const coreComponentStyles = StyleSheet.create(
    baseCoreStyles as unknown as Record<keyof CoreComponentStyles, RNStyle>,
  ) as unknown as CoreComponentStyles;

  const layoutStyles = StyleSheet.create({
    row: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
  });

  const helperStyles: HelperStyles = {
    background: StyleSheet.create({
      background: { backgroundColor: colors.background },
      surface: { backgroundColor: colors.surface },
      primary: { backgroundColor: colors.primary },
      secondary: { backgroundColor: colors.secondary },
      accent: { backgroundColor: colors.accent },
      success: { backgroundColor: colors.success },
      danger: { backgroundColor: colors.danger },
      warning: { backgroundColor: colors.warning },
      info: { backgroundColor: colors.info },
      white: { backgroundColor: colors.white },
      neutral: { backgroundColor: colors.neutral400 },
      transparent: { backgroundColor: colors.transparent },
    }),
    text: StyleSheet.create({
      default: { color: colors.text },
      white: { color: colors.white },
      black: { color: colors.black },
      muted: { color: colors.textMuted },
      primary: { color: colors.primary },
      secondary: { color: colors.secondary },
      accent: { color: colors.accent },
      danger: { color: colors.danger },
      warning: { color: colors.warning },
      success: { color: colors.success },
      info: { color: colors.info },
      strong: { fontWeight: "800" },
      underline: { textDecorationLine: "underline" },
      strike: { textDecorationLine: "line-through" },
      small: {
        fontSize: tokens.font.sm,
        lineHeight: Math.round(tokens.font.sm * 1.4),
      },
      center: { textAlign: "center" },
      left: { textAlign: "left" },
      right: { textAlign: "right" },
    }),
    row: layoutStyles.row,
    col: StyleSheet.create({
      auto: {
        flexGrow: 0,
        flexShrink: 0,
        flexBasis: "auto",
        width: "auto",
      },
      grow: {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        width: "auto",
      },
      ...generateColStyles(),
    }),
    justifyContent: StyleSheet.create({
      start: { justifyContent: "flex-start" },
      center: { justifyContent: "center" },
      spaceBetween: { justifyContent: "space-between" },
      spaceAround: { justifyContent: "space-around" },
      spaceEvenly: { justifyContent: "space-evenly" },
    }),
    alignItems: StyleSheet.create({
      start: { alignItems: "flex-start" },
      end: { alignItems: "flex-end" },
      center: { alignItems: "center" },
      stretch: { alignItems: "stretch" },
      baseline: { alignItems: "baseline" },
    }),
    container: StyleSheet.create({
      flex: { flex: 1 },
      center: {
        justifyContent: "center",
        alignItems: "center",
        alignSelf: "center",
      },
    }),
    ...generateSpacerStyles(spacing),
  };

  return {
    spacing,
    styles: {
      ...coreComponentStyles,
      ...helperStyles,
    },
  };
}
