import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type DependencyList,
} from "react";
import { StyleSheet, useColorScheme as useRNColorScheme } from "react-native";
import { useResponsive } from "../hooks/useResponsive";
import type { NamedStyles } from "../types";
import { buildFluidTheme, getThemeKey, mergeThemeColors } from "./createTheme";
import { defaultDarkTheme, defaultLightTheme, defaultThemes } from "./palettes";
import type {
  ColorScheme,
  ColorSchemeSetting,
  FluidTheme,
  ThemeColors,
  ThemeContextValue,
  ThemeDefinition,
  ThemeProviderProps,
  ThemeTarget,
} from "./types";

const ThemeContext = createContext<ThemeContextValue | null>(null);

let _activeTheme: FluidTheme | null = null;

/**
 * Non-reactive accessor returning the most recently rendered {@link FluidTheme}
 * from {@link ThemeProvider}, or `null` if no provider is mounted.
 *
 * Inside React components, prefer {@link useTheme} or {@link useFluidStyles}.
 */
export function getActiveTheme(): FluidTheme | null {
  return _activeTheme;
}

function normalizeThemesInput(
  input?: ThemeDefinition[] | Record<string, ThemeDefinition>,
): Record<string, ThemeDefinition> {
  if (!input) {
    return {};
  }

  const entries = Array.isArray(input) ? input : Object.values(input);
  const map: Record<string, ThemeDefinition> = {};
  for (const def of entries) {
    map[getThemeKey(def.name, def.scheme)] = def;
  }
  return map;
}

function resolveTargetKeys(
  activeName: string,
  activeScheme: ColorScheme,
  target?: ThemeTarget,
): string[] {
  const name = target?.name ?? activeName;
  if (target?.scheme === "all") {
    return [getThemeKey(name, "light"), getThemeKey(name, "dark")];
  }
  return [getThemeKey(name, target?.scheme ?? activeScheme)];
}

/**
 * Provides a responsive {@link FluidTheme} (connected to {@link useResponsive})
 * and runtime theme-management actions (`setTheme`, `setColorScheme`,
 * `registerTheme`, `updateThemeColors`, `resetThemeColors`) to the component tree.
 *
 * @example
 * ```tsx
 * import { ThemeProvider, createTheme } from "react-native-fluid-styles";
 *
 * const oceanLight = createTheme({
 *   name: "ocean",
 *   scheme: "light",
 *   colors: { primary: "#0284c7" },
 * });
 *
 * export function App() {
 *   return (
 *     <ThemeProvider themes={[oceanLight]} initialTheme="ocean">
 *       <RootNavigator />
 *     </ThemeProvider>
 *   );
 * }
 * ```
 */
export function ThemeProvider({
  children,
  themes,
  initialTheme = "default",
  colorScheme: colorSchemeProp = "system",
  defaultColorScheme = "light",
  onThemeChange,
  onColorSchemeChange,
}: ThemeProviderProps) {
  const responsive = useResponsive();
  const systemScheme = useRNColorScheme();

  const [themeName, setThemeNameState] = useState<string>(initialTheme);
  const [colorSchemeSetting, setColorSchemeSettingState] =
    useState<ColorSchemeSetting>(colorSchemeProp);
  const [runtimeThemes, setRuntimeThemes] = useState<
    Record<string, ThemeDefinition>
  >({});
  const [colorOverridesByKey, setColorOverridesByKey] = useState<
    Record<string, Partial<ThemeColors>>
  >({});

  // Sync if caller updates the `colorScheme` prop directly.
  useEffect(() => {
    setColorSchemeSettingState(colorSchemeProp);
  }, [colorSchemeProp]);

  const resolvedScheme: ColorScheme =
    colorSchemeSetting === "system"
      ? systemScheme === "dark" || systemScheme === "light"
        ? systemScheme
        : defaultColorScheme
      : colorSchemeSetting;

  const registry = useMemo<Record<string, ThemeDefinition>>(() => {
    return {
      ...defaultThemes,
      ...normalizeThemesInput(themes),
      ...runtimeThemes,
    };
  }, [themes, runtimeThemes]);

  const activeDefinition = useMemo<ThemeDefinition>(() => {
    const exactKey = getThemeKey(themeName, resolvedScheme);
    if (registry[exactKey]) {
      return registry[exactKey];
    }

    const alternateScheme: ColorScheme =
      resolvedScheme === "dark" ? "light" : "dark";
    const alternateKey = getThemeKey(themeName, alternateScheme);
    if (registry[alternateKey]) {
      return registry[alternateKey];
    }

    return resolvedScheme === "dark" ? defaultDarkTheme : defaultLightTheme;
  }, [registry, themeName, resolvedScheme]);

  const activeKey = getThemeKey(activeDefinition.name, activeDefinition.scheme);
  const activeOverrides = colorOverridesByKey[activeKey];

  const theme = useMemo<FluidTheme>(() => {
    return buildFluidTheme(activeDefinition, responsive, activeOverrides);
  }, [activeDefinition, responsive, activeOverrides]);

  useEffect(() => {
    _activeTheme = theme;
  }, [theme]);

  useEffect(() => {
    return () => {
      _activeTheme = null;
    };
  }, []);

  const setTheme = useCallback(
    (name: string) => {
      let nextName = name;
      let nextScheme: ColorScheme | undefined;

      if (name.endsWith(".light") && registry[name]) {
        nextName = name.slice(0, -".light".length);
        nextScheme = "light";
      } else if (name.endsWith(".dark") && registry[name]) {
        nextName = name.slice(0, -".dark".length);
        nextScheme = "dark";
      }

      setThemeNameState(nextName);
      if (nextScheme) {
        setColorSchemeSettingState(nextScheme);
        onColorSchemeChange?.(nextScheme);
      }

      const effectiveScheme: ColorScheme = nextScheme ?? resolvedScheme;
      onThemeChange?.(nextName, effectiveScheme);
    },
    [registry, resolvedScheme, onThemeChange, onColorSchemeChange],
  );

  const setColorScheme = useCallback(
    (setting: ColorSchemeSetting) => {
      setColorSchemeSettingState(setting);
      onColorSchemeChange?.(setting);
    },
    [onColorSchemeChange],
  );

  const toggleColorScheme = useCallback(() => {
    const next: ColorScheme = resolvedScheme === "dark" ? "light" : "dark";
    setColorSchemeSettingState(next);
    onColorSchemeChange?.(next);
  }, [resolvedScheme, onColorSchemeChange]);

  const registerTheme = useCallback(
    <TColors extends ThemeColors>(
      definition: ThemeDefinition<TColors>,
      options?: { activate?: boolean },
    ) => {
      const key = getThemeKey(definition.name, definition.scheme);
      setRuntimeThemes((prev) => ({
        ...prev,
        [key]: definition as unknown as ThemeDefinition,
      }));

      if (options?.activate) {
        setThemeNameState(definition.name);
        setColorSchemeSettingState(definition.scheme);
        onThemeChange?.(definition.name, definition.scheme);
        onColorSchemeChange?.(definition.scheme);
      }
    },
    [onThemeChange, onColorSchemeChange],
  );

  const registerThemes = useCallback((definitions: ThemeDefinition[]) => {
    setRuntimeThemes((prev) => {
      const next = { ...prev };
      for (const def of definitions) {
        next[getThemeKey(def.name, def.scheme)] = def;
      }
      return next;
    });
  }, []);

  const updateThemeColors = useCallback(
    (
      colors: Partial<ThemeColors> & Record<string, string>,
      target?: ThemeTarget,
    ) => {
      const targetKeys = resolveTargetKeys(
        activeDefinition.name,
        activeDefinition.scheme,
        target,
      );

      setColorOverridesByKey((prev) => {
        const next = { ...prev };
        for (const targetKey of targetKeys) {
          next[targetKey] = mergeThemeColors(
            (prev[targetKey] ?? {}) as ThemeColors,
            colors,
          );
        }
        return next;
      });
    },
    [activeDefinition.name, activeDefinition.scheme],
  );

  const resetThemeColors = useCallback(
    (target?: ThemeTarget) => {
      const targetKeys = resolveTargetKeys(
        activeDefinition.name,
        activeDefinition.scheme,
        target,
      );

      setColorOverridesByKey((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const targetKey of targetKeys) {
          if (targetKey in next) {
            delete next[targetKey];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    },
    [activeDefinition.name, activeDefinition.scheme],
  );

  const availableThemes = useMemo(() => Object.keys(registry), [registry]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      themeName: activeDefinition.name,
      colorScheme: activeDefinition.scheme,
      colorSchemeSetting,
      availableThemes,
      setTheme,
      setColorScheme,
      toggleColorScheme,
      registerTheme,
      registerThemes,
      updateThemeColors,
      resetThemeColors,
    }),
    [
      theme,
      activeDefinition.name,
      activeDefinition.scheme,
      colorSchemeSetting,
      availableThemes,
      setTheme,
      setColorScheme,
      toggleColorScheme,
      registerTheme,
      registerThemes,
      updateThemeColors,
      resetThemeColors,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/**
 * Returns the current {@link ThemeContextValue} including the active
 * responsive {@link FluidTheme} and theme mutation actions.
 *
 * Must be called inside a {@link ThemeProvider}.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}

/**
 * React hook that creates and memoizes a `StyleSheet` using the active
 * {@link FluidTheme} (combining theme colors, pre-built styles, responsive
 * tokens, and window dimension helpers).
 *
 * **Note:** If `createStyles` captures component props or state, pass them in
 * `deps` (or prefer calling `const r = useResponsive()` and `const { theme } = useTheme()`
 * directly with your own `useMemo(..., [r, theme, ...deps])`) so styles never go stale.
 *
 * @param createStyles - Factory receiving the current {@link FluidTheme} and returning named styles.
 * @param deps - Optional dependency list for values captured by `createStyles`.
 */
export function useFluidStyles<T extends NamedStyles<T>>(
  createStyles: (theme: FluidTheme) => T,
  deps: DependencyList = [],
): T {
  const { theme } = useTheme();

  return useMemo(() => StyleSheet.create(createStyles(theme)), [theme, ...deps]);
}
