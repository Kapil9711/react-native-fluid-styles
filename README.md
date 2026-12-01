# react-native-fluid-styles

Responsive design utilities, breakpoint helpers, dynamic design tokens, and an integrated fluid theming system for React Native — written in strict TypeScript.

---

## Rules for Writing Styles (Important for Developers & AI Agents)

Follow these conventions consistently when implementing UI in any project using `react-native-fluid-styles`:

1. **ALWAYS call `const r = useResponsive()` inside your component and create styles in the component** (with `useMemo(() => StyleSheet.create(...), [r, ...deps])` or directly), **instead of `useResponsiveStyles`**.
   - **Why?** Wrapper hooks like `useResponsiveStyles` memoize on `[r]` (or `[r, ...deps]`). If your styles reference component props, state, or theme values that aren't tracked properly, the memoized styles become **stale** across renders. Calling `const r = useResponsive()` directly keeps every dependency explicit and bug-free.
2. **When using the theming system, call `const { theme } = useTheme()` alongside (or via `theme.responsive`)** and include `[theme, ...deps]` (or `[r, theme, ...deps]`) in `useMemo`.
3. **Prefer `r.tokens` and `theme.styles` over hardcoded pixel numbers** so typography, spacing, radii, buttons, inputs, and cards scale automatically across small phones, phones, foldables, and tablets.

### ✅ Recommended Pattern (Responsive Only)

```tsx
import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useResponsive } from "react-native-fluid-styles";

type Props = {
  isActive: boolean;
};

export function StatusBanner({ isActive }: Props) {
  const r = useResponsive();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          width: "100%",
          maxWidth: r.maxContentWidth,
          padding: r.isTablet ? r.tokens.padding.xl : r.tokens.padding.md,
          borderRadius: r.tokens.card.radius,
          backgroundColor: isActive ? "#dcfce7" : "#f3f4f6",
          gap: r.tokens.spacing.sm,
        },
        title: {
          fontSize: r.tokens.font.lg,
          fontWeight: "700",
          color: isActive ? "#166534" : "#374151",
        },
      }),
    [r, isActive],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {isActive ? "Active" : "Inactive"}
      </Text>
    </View>
  );
}
```

### ✅ Recommended Pattern (Responsive + Themed)

`theme.responsive` is already the live `ResponsiveAPI` (`r`), or you can call `const r = useResponsive()` explicitly for clarity:

```tsx
import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useResponsive, useTheme } from "react-native-fluid-styles";

type Props = {
  highlighted?: boolean;
};

export function ProfileCard({ highlighted = false }: Props) {
  const r = useResponsive();
  const { theme } = useTheme();
  const { colors } = theme;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          width: "100%",
          maxWidth: r.maxContentWidth,
          padding: r.tokens.card.padding,
          borderRadius: r.tokens.card.radius,
          backgroundColor: colors.surface,
          borderWidth: highlighted ? 2 : 1,
          borderColor: highlighted ? colors.primary : colors.border,
          gap: r.tokens.spacing.md,
        },
        title: {
          color: colors.text,
          fontSize: r.isTablet ? r.tokens.font["2xl"] : r.tokens.font.xl,
          fontWeight: "700",
        },
        subtitle: {
          color: colors.textMuted,
          fontSize: r.tokens.font.sm,
        },
      }),
    [r, colors, highlighted],
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Fluid & Themed</Text>
      <Text style={styles.subtitle}>
        Adapts to theme colors, light/dark mode, and screen size without stale closures.
      </Text>
    </View>
  );
}
```

### ❌ Avoid `useResponsiveStyles` / `useFluidStyles` When Styles Depend on State or Props

```tsx
// ❌ AVOID: `isActive` is captured in a closure and will go stale unless manually listed in deps
const styles = useResponsiveStyles((r) => ({
  box: { backgroundColor: isActive ? "green" : "gray" },
}));
```

---

## Installation

```bash
npm install react-native-fluid-styles
```

### Peer Dependencies

| Package        | Version  |
| -------------- | -------- |
| `react`        | `>=18`   |
| `react-native` | `>=0.72` |

---

## Setting Up `ThemeProvider`

Wrap your root component with `<ThemeProvider>`. It works with zero configuration using built-in `default` light & dark themes and automatically tracks the device color scheme (`colorScheme="system"`).

```tsx
import React from "react";
import { ThemeProvider } from "react-native-fluid-styles";
import { RootNavigator } from "./RootNavigator";

export default function App() {
  return (
    <ThemeProvider initialTheme="default" colorScheme="system">
      <RootNavigator />
    </ThemeProvider>
  );
}
```

### `ThemeProvider` Props

| Prop                 | Type                                                    | Default     | Description                                                                 |
| -------------------- | ------------------------------------------------------- | ----------- | --------------------------------------------------------------------------- |
| `children`           | `ReactNode`                                             | Required    | App component tree.                                                         |
| `themes`             | `ThemeDefinition[] \| Record<string, ThemeDefinition>`  | `undefined` | Custom themes merged alongside built-in `default.light` and `default.dark`. |
| `initialTheme`       | `string`                                                | `"default"` | Initial theme family name (e.g. `"default"`, `"ocean"`).                    |
| `colorScheme`        | `"light" \| "dark" \| "system"`                         | `"system"`  | Active color scheme preference (`"system"` follows `useColorScheme()`).     |
| `defaultColorScheme` | `"light" \| "dark"`                                     | `"light"`   | Fallback scheme when `colorScheme="system"` and the OS returns null.        |
| `onThemeChange`      | `(themeName: string, scheme: ColorScheme) => void`      | `undefined` | Callback fired when active theme changes (useful for persistence).          |
| `onColorSchemeChange`| `(setting: ColorSchemeSetting) => void`                 | `undefined` | Callback fired when color scheme preference changes.                        |

---

## How to Add a New Theme Properly

Follow this workflow whenever adding custom themes to a React Native project:

### Step 1: Create a Theme File (e.g. `src/themes/appThemes.ts`)

Choose the builder that best fits your theme:

- **`createThemePair()`** — Best when defining both `light` and `dark` variants of a brand theme in one place.
- **`createTheme()`** — Best for a single `"light"` or `"dark"` theme variant.
- **`extendTheme()`** — Best when deriving a variation from an existing theme (such as `defaultLightTheme` or `defaultDarkTheme`).

All unspecified colors automatically inherit from the built-in light/dark palettes, and all sizes/spacings are automatically powered by `r.tokens`.

```ts
// src/themes/appThemes.ts
import {
  createTheme,
  createThemePair,
  defaultDarkTheme,
  extendTheme,
} from "react-native-fluid-styles";

// 1. Light + Dark pair sharing brand colors
export const [oceanLight, oceanDark] = createThemePair({
  name: "ocean",
  fontFamily: "Inter", // optional
  shared: {
    primary: "#0284c7",
    secondary: "#0369a1",
    accent: "#38bdf8",
  },
  light: {
    background: "#f0f9ff",
    surface: "#e0f2fe",
    border: "#bae6fd",
    text: "#0c4a6e",
  },
  dark: {
    background: "#082f49",
    surface: "#0c4a6e",
    border: "#075985",
    text: "#f0f9ff",
  },
});

// 2. Single custom theme with component styleOverrides
export const cyberpunkDark = createTheme({
  name: "cyberpunk",
  scheme: "dark",
  colors: {
    primary: "#ff003c",
    secondary: "#9600ff",
    accent: "#00fff9",
    background: "#0d0208",
    surface: "#1a0612",
    border: "#3b0724",
    text: "#00ff41",
  },
  styleOverrides: ({ colors, tokens }) => ({
    ButtonPrimary: {
      borderRadius: tokens.radius.sm,
      borderColor: colors.accent,
    },
    Card: {
      borderRadius: tokens.radius.sm,
    },
  }),
});

// 3. Extending an existing theme
export const midnightDark = extendTheme(defaultDarkTheme, {
  name: "midnight",
  colors: {
    primary: "#38bdf8",
    background: "#020617",
    surface: "#0f172a",
    border: "#1e293b",
  },
});

export const appThemes = [oceanLight, oceanDark, cyberpunkDark, midnightDark];
```

### Step 2 (Optional): Add TypeScript Autocomplete for Custom Color Keys

If your custom themes introduce brand-specific color keys (e.g. `brandGold`), augment `CustomThemeColors` in a `.d.ts` file (e.g. `src/types/fluid-styles.d.ts`):

```ts
import "react-native-fluid-styles";

declare module "react-native-fluid-styles" {
  interface CustomThemeColors {
    brandGold?: string;
    cardHighlight?: string;
  }
}
```

### Step 3: Register Your Themes in `ThemeProvider`

```tsx
// App.tsx
import React from "react";
import { ThemeProvider } from "react-native-fluid-styles";
import { appThemes } from "./src/themes/appThemes";

export default function App() {
  return (
    <ThemeProvider
      themes={appThemes}
      initialTheme="ocean"
      colorScheme="system"
    >
      <RootNavigator />
    </ThemeProvider>
  );
}
```

### Step 4: Switch Themes, Add Themes at Runtime, or Update Colors Live

Use `useTheme()` anywhere inside `ThemeProvider`:

```tsx
import React from "react";
import { Pressable, Text, View } from "react-native";
import { createTheme, useResponsive, useTheme } from "react-native-fluid-styles";

export function ThemeSettingsScreen() {
  const r = useResponsive();
  const {
    theme,
    themeName,
    colorScheme,
    colorSchemeSetting,
    availableThemes,
    setTheme,
    setColorScheme,
    toggleColorScheme,
    registerTheme,
    updateThemeColors,
    resetThemeColors,
  } = useTheme();

  const handleInstallNewTheme = () => {
    registerTheme(
      createTheme({
        name: "sunset",
        scheme: colorScheme,
        colors: { primary: "#f97316", accent: "#ec4899" },
      }),
      { activate: true },
    );
  };

  return (
    <View style={[theme.styles.Bg, theme.styles.container.flex, theme.styles.p4, theme.styles.g3]}>
      <Text style={theme.styles.H3}>Theme Settings</Text>
      <Text style={[theme.styles.Text, theme.styles.text.muted]}>
        Active: {themeName} ({colorScheme}, setting: {colorSchemeSetting})
      </Text>
      <Text style={theme.styles.Code}>
        Registered: {availableThemes.join(", ")}
      </Text>

      {/* Switch to a registered theme */}
      <Pressable
        style={[theme.styles.Button, theme.styles.ButtonPrimary]}
        onPress={() => setTheme("ocean")}
      >
        <Text style={theme.styles.ButtonPrimaryText}>Use Ocean Theme</Text>
      </Pressable>

      {/* Toggle light / dark or follow system */}
      <View style={[theme.styles.row, theme.styles.g2]}>
        <Pressable
          style={[theme.styles.Button, theme.styles.ButtonDefault, theme.styles.col.grow]}
          onPress={toggleColorScheme}
        >
          <Text style={theme.styles.ButtonDefaultText}>Toggle Light/Dark</Text>
        </Pressable>
        <Pressable
          style={[theme.styles.Button, theme.styles.ButtonDefault, theme.styles.col.grow]}
          onPress={() => setColorScheme("system")}
        >
          <Text style={theme.styles.ButtonDefaultText}>Follow System</Text>
        </Pressable>
      </View>

      {/* Live-update colors on the active theme (or pass { scheme: "all" } for both light & dark) */}
      <Pressable
        style={[theme.styles.Button, theme.styles.ButtonDefault]}
        onPress={() => updateThemeColors({ primary: "#10b981" }, { scheme: "all" })}
      >
        <Text style={theme.styles.ButtonDefaultText}>Update Primary Color (Light & Dark)</Text>
      </Pressable>

      {/* Reset runtime color overrides */}
      <Pressable
        style={[theme.styles.Button, theme.styles.ButtonDefault]}
        onPress={() => resetThemeColors({ scheme: "all" })}
      >
        <Text style={theme.styles.ButtonDefaultText}>Reset Color Overrides</Text>
      </Pressable>

      {/* Dynamically register and activate a brand-new theme at runtime */}
      <Pressable
        style={[theme.styles.Button, theme.styles.ButtonDefault]}
        onPress={handleInstallNewTheme}
      >
        <Text style={theme.styles.ButtonDefaultText}>Add & Activate Sunset Theme</Text>
      </Pressable>

      <Text style={[theme.styles.text.small, theme.styles.text.muted]}>
        Screen: {r.width}x{r.height} ({r.deviceType})
      </Text>
    </View>
  );
}
```

### Accessing the Active Theme Outside React Components

```ts
import { getActiveTheme } from "react-native-fluid-styles";

const currentPrimary = getActiveTheme()?.colors.primary;
```

---

## Using the Built-In Style Utilities (`theme.styles`)

Every `FluidTheme` includes pre-built `StyleSheet` objects whose font sizes, heights, radii, padding, margins, and gaps come directly from `r.tokens`. Compose them freely with React Native style arrays (`style={[...]}`).

### 1. Typography Styles

```tsx
<Text style={theme.styles.H1}>Heading 1 (4xl)</Text>
<Text style={theme.styles.H2}>Heading 2 (3xl)</Text>
<Text style={theme.styles.H3}>Heading 3 (2xl)</Text>
<Text style={theme.styles.H4}>Heading 4 (xl)</Text>
<Text style={theme.styles.H5}>Heading 5 (lg)</Text>
<Text style={theme.styles.H6}>Heading 6 (md)</Text>
<Text style={theme.styles.Lead}>Lead paragraph</Text>
<Text style={theme.styles.Text}>Body text</Text>
<Text style={theme.styles.Link}>Link text</Text>
<Text style={theme.styles.Code}>const x = 1;</Text>
```

#### Text Modifiers (`theme.styles.text.*`)

Combine modifiers with any text style:

```tsx
<Text style={[theme.styles.Text, theme.styles.text.muted]}>Muted</Text>
<Text style={[theme.styles.Text, theme.styles.text.primary, theme.styles.text.strong]}>Bold Primary</Text>
<Text style={[theme.styles.Text, theme.styles.text.danger, theme.styles.text.center]}>Centered Error</Text>
<Text style={[theme.styles.Text, theme.styles.text.small, theme.styles.text.underline]}>Small Underlined</Text>
```

Available `theme.styles.text` keys:
- **Colors**: `default`, `white`, `black`, `muted`, `primary`, `secondary`, `accent`, `danger`, `warning`, `success`, `info`
- **Formatting**: `strong`, `underline`, `strike`, `small`, `center`, `left`, `right`

### 2. Core Component Styles

```tsx
{/* Screen background */}
<View style={[theme.styles.Bg, theme.styles.container.flex]}>

  {/* Card */}
  <View style={[theme.styles.Card, theme.styles.g2]}>
    <Text style={theme.styles.H5}>Card Title</Text>
    <Text style={theme.styles.CardText}>Muted card body copy</Text>
  </View>

  {/* Input */}
  <TextInput
    style={theme.styles.TextInput}
    placeholder="Email address"
    placeholderTextColor={theme.colors.textMuted}
  />

  {/* Primary & Default Buttons */}
  <Pressable style={[theme.styles.Button, theme.styles.ButtonPrimary]}>
    <Text style={theme.styles.ButtonPrimaryText}>Continue</Text>
  </Pressable>

  <Pressable style={[theme.styles.Button, theme.styles.ButtonDefault]}>
    <Text style={theme.styles.ButtonDefaultText}>Cancel</Text>
  </Pressable>

  {/* Labels & Tags */}
  <View style={[theme.styles.row, theme.styles.alignItems.center]}>
    <View style={theme.styles.Label}>
      <Text style={theme.styles.LabelText}>PRO</Text>
    </View>
    <View style={theme.styles.Tag}>
      <Text style={theme.styles.TagText}>React Native</Text>
    </View>
  </View>

</View>
```

### 3. Fluid Spacer Utilities (`m*`, `p*`, `g*`)

All spacer utilities are backed by `theme.spacing` (which scales fluidly from `r.tokens.spacing`):

| Step | Token Mapping        |
| ---- | -------------------- |
| `0`  | `0`                  |
| `1`  | `tokens.spacing.xs`  |
| `2`  | `tokens.spacing.sm`  |
| `3`  | `tokens.spacing.md`  |
| `4`  | `tokens.spacing.lg`  |
| `5`  | `tokens.spacing["3xl"]` |

- **Margin**: `m0`–`m5`, `mx0`–`mx5`, `my0`–`my5`, `mt0`–`mt5`, `mb0`–`mb5`, `ml0`–`ml5`, `mr0`–`mr5`
- **Padding**: `p0`–`p5`, `px0`–`px5`, `py0`–`py5`, `pt0`–`pt5`, `pb0`–`pb5`, `pl0`–`pl5`, `pr0`–`pr5`
- **Gap**: `g0`–`g5`

```tsx
<View style={[theme.styles.px4, theme.styles.py3, theme.styles.mb4, theme.styles.g2]}>
  <Text style={theme.styles.Text}>Spaced item 1</Text>
  <Text style={theme.styles.Text}>Spaced item 2</Text>
</View>
```

### 4. 12-Column Grid, Flex & Background Helpers

```tsx
<View style={[theme.styles.row, theme.styles.justifyContent.spaceBetween, theme.styles.alignItems.center]}>
  <View style={theme.styles.col.col4}>
    <Text style={theme.styles.Text}>33% width</Text>
  </View>
  <View style={theme.styles.col.col8}>
    <Text style={theme.styles.Text}>67% width</Text>
  </View>
</View>

{/* Auto + Grow columns */}
<View style={[theme.styles.row, theme.styles.g2]}>
  <View style={theme.styles.col.auto}>
    <Text style={theme.styles.Text}>Fits content</Text>
  </View>
  <View style={theme.styles.col.grow}>
    <Text style={theme.styles.Text}>Fills remaining width</Text>
  </View>
</View>
```

Available layout & background helpers:
- `theme.styles.col`: `auto`, `grow`, `col1`–`col12`
- `theme.styles.justifyContent`: `start`, `center`, `spaceBetween`, `spaceAround`, `spaceEvenly`
- `theme.styles.alignItems`: `start`, `end`, `center`, `stretch`, `baseline`
- `theme.styles.container`: `flex`, `center`
- `theme.styles.background`: `background`, `surface`, `primary`, `secondary`, `accent`, `success`, `danger`, `warning`, `info`, `white`, `neutral`, `transparent`

---

## Color Palette Reference (`theme.colors`)

| Category       | Keys                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| **Semantic**   | `text`, `textMuted`, `background`, `surface`, `border`                                                   |
| **Contextual** | `primary`, `secondary`, `accent`, `success`, `danger`, `warning`, `info`                                 |
| **Base**       | `transparent`, `black`, `white`, `red`, `blue`, `green`, `orange`, `purple`                              |
| **Neutrals**   | `neutral50`, `neutral100`, `neutral200`, `neutral300`, `neutral400`, `neutral600`, `neutral650`, `neutral700`, `neutral800`, `neutral900`, `neutral1000`, `neutral1100`, `neutral1200` |

---

## Responsive API Reference

### `const r = useResponsive(): ResponsiveAPI`

| Property            | Type                                            | Description                                               |
| ------------------- | ----------------------------------------------- | --------------------------------------------------------- |
| `width` / `height`  | `number`                                        | Current window dimensions in dp.                          |
| `isLandscape`       | `boolean`                                       | `true` when `width > height`.                             |
| `isPortrait`        | `boolean`                                       | `true` when `height >= width`.                            |
| `deviceType`        | `"small-phone" \| "phone" \| "fold" \| "tablet"`| Device form-factor bucket (based on shorter viewport side).|
| `layoutSize`        | `"compact" \| "medium" \| "expanded"`           | Material-inspired width class.                            |
| `isSmallPhone`      | `boolean`                                       | `min(width, height) <= 360`.                              |
| `isPhone`           | `boolean`                                       | `360 < min(width, height) < 600`.                         |
| `isFold`            | `boolean`                                       | `600 <= min(width, height) < 768`.                        |
| `isTablet`          | `boolean`                                       | `min(width, height) >= 768`.                              |
| `isCompact`         | `boolean`                                       | `width < 600`.                                            |
| `isMedium`          | `boolean`                                       | `600 <= width < 900`.                                     |
| `isExpanded`        | `boolean`                                       | `width >= 900`.                                           |
| `columns`           | `number`                                        | Recommended grid columns (`1`–`4`).                       |
| `scale(size)`       | `(size: number) => number`                      | Clamped horizontal linear scale (`320–420dp` / `390dp`).  |
| `vs(size)`          | `(size: number) => number`                      | Clamped vertical linear scale (`568–932dp` / `844dp`).    |
| `ms(size, factor?)` | `(size: number, factor?: number) => number`     | Damped horizontal scale (default `factor = 0.25`).        |
| `mvs(size, factor?)`| `(size: number, factor?: number) => number`     | Damped vertical scale (default `factor = 0.25`).          |
| `fs(size, factor?)` | `(size: number, factor?: number) => number`     | Balanced font scale (`0.75` below `390dp`, `min = 11dp`). |
| `wp(percent)`       | `(percent: number) => number`                   | Pixel-rounded width percentage (`0–100`).                 |
| `hp(percent)`       | `(percent: number) => number`                   | Pixel-rounded height percentage (`0–100`).                |
| `maxContentWidth`   | `number`                                        | `Math.max(0, Math.min(width - ms(32), 1200))`.            |
| `maxFormWidth`      | `number`                                        | `Math.max(0, Math.min(width - ms(32), 560))`.             |
| `tokens`            | `ResponsiveTokens`                              | Dynamic design tokens for the current screen & device.    |

### Dynamic Design Tokens (`r.tokens`)

| Token Group | Keys & Base Values (dp)                                                                              | Scaler | Fold / Tablet Multiplier |
| ----------- | ---------------------------------------------------------------------------------------------------- | ------ | ------------------------ |
| `font`      | `xs: 12`, `sm: 14`, `md: 16`, `lg: 18`, `xl: 22`, `2xl: 28`, `3xl: 34`, `4xl: 42`, `5xl: 48`, `6xl: 56` | `fs`   | `1.12x` / `1.25x`        |
| `spacing`   | `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `2xl: 24`, `3xl: 32`, `4xl: 40`                      | `ms` (`0.6` below `390dp`) | `1.12x` / `1.25x` |
| `padding`   | `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `2xl: 24`, `3xl: 32`                                 | `ms` (`0.6` below `390dp`) | `1.12x` / `1.25x` |
| `margin`    | `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `2xl: 24`, `3xl: 32`, `4xl: 44`, `5xl: 52`           | `ms` (`0.6` below `390dp`) | `1.12x` / `1.25x` |
| `radius`    | `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `2xl: 28`, `full: 999` (constant)                    | `ms` (`0.6` below `390dp`) | `1.08x` / `1.15x` |
| `icon`      | `xs: 12`, `sm: 16`, `md: 20`, `lg: 24`, `xl: 32`, `2xl: 40`                                          | `ms` (`0.6` below `390dp`) | `1.1x` / `1.2x`   |
| `button`    | `sm: 40`, `md: 48`, `lg: 56`, `xl: 64`                                                               | `mvs` (`0.3`, min `36dp`)  | `1.08x` / `1.15x` |
| `input`     | `xs: 40`, `sm: 44`, `md: 52`, `lg: 58`, `xl: 64`                                                     | `mvs` (`0.3`, min `36dp`)  | `1.08x` / `1.15x` |
| `avatar`    | `sm: 32`, `md: 48`, `lg: 64`, `xl: 80`, `2xl: 120`                                                   | `ms` (`0.6` below `390dp`) | `1.1x` / `1.2x`   |
| `card`      | `radius: 24` (`1.08x` fold / `1.15x` tablet), `padding: 16` (`1.12x` fold / `1.25x` tablet)          | `ms` (`0.6` below `390dp`) | `1.08x–1.12x` / `1.15x–1.25x` |

### Standalone Utilities (Outside Components)

- **Constants**: `BASE_WIDTH` (`390`), `BASE_HEIGHT` (`844`), `MIN_SCALE_WIDTH` (`320`), `MAX_SCALE_WIDTH` (`420`), `MIN_SCALE_HEIGHT` (`568`), `MAX_SCALE_HEIGHT` (`932`), `MIN_FONT_SIZE` (`11`).
- **Scaling**: `clamp`, `getShortSide`, `getEffectiveWidth`, `getEffectiveHeight`, `scale` (`s`), `verticalScale` (`vs`), `moderateScale` (`ms`), `moderateVerticalScale` (`mvs`), `fontScale` (`fs`), `widthPercentage` (`wp`), `heightPercentage` (`hp`), `SCREEN_WIDTH`, `SCREEN_HEIGHT`.
- **Breakpoints**: `getScreenWidth`, `getScreenHeight`, `getDeviceType`, `getLayoutSize`, `getColumns`.
- **Non-reactive helpers**: `IS_SMALL_PHONE`, `IS_PHONE`, `IS_FOLD`, `IS_TABLET`, `IS_LANDSCAPE`, `IS_PORTRAIT`.
- **Theme builders**: `createTheme`, `createThemePair`, `extendTheme`, `buildFluidTheme`, `mergeThemeColors`, `getThemeKey`, `getActiveTheme`.

---

## Development

```bash
npm install
npm run typecheck
npm test
npm run build
```

## License

[MIT](./LICENSE)
