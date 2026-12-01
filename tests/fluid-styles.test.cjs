const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");

// Configurable mock state for React Native primitives.
const mockState = {
  width: 390,
  height: 844,
  colorScheme: "light",
};

const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "react") {
    const actualReact = originalLoad.call(this, request, parent, isMain);
    return {
      ...actualReact,
      useMemo: (fn) => fn(),
    };
  }
  if (request === "react-native") {
    return {
      Dimensions: {
        get: () => ({ width: mockState.width, height: mockState.height }),
      },
      PixelRatio: {
        roundToNearestPixel: (n) => Math.round(n * 2) / 2,
      },
      StyleSheet: {
        create: (styles) => styles,
      },
      useWindowDimensions: () => ({
        width: mockState.width,
        height: mockState.height,
      }),
      useColorScheme: () => mockState.colorScheme,
    };
  }
  return originalLoad.call(this, request, parent, isMain);
};

const lib = require("../dist/index.js");

test("responsive scaling & clamping utilities", () => {
  assert.equal(lib.BASE_WIDTH, 390);
  assert.equal(lib.BASE_HEIGHT, 844);
  assert.equal(lib.clamp(100, 320, 420), 320);
  assert.equal(lib.clamp(500, 320, 420), 420);
  assert.equal(lib.clamp(390, 320, 420), 390);

  assert.equal(lib.getEffectiveWidth(280), 320);
  assert.equal(lib.getEffectiveWidth(800), 420);
  assert.equal(lib.getEffectiveHeight(400), 568);
  assert.equal(lib.getEffectiveHeight(1200), 932);

  // At base dimensions 390x844, scale(x) === x and vs(x) === x
  assert.equal(lib.scale(16, 390), 16);
  assert.equal(lib.s(16, 390), 16);
  assert.equal(lib.verticalScale(48, 844), 48);
  assert.equal(lib.vs(48, 844), 48);
  assert.equal(lib.moderateScale(16, 0.25, 390), 16);
  assert.equal(lib.ms(16, 0.25, 390), 16);

  assert.equal(lib.wp(50, 400), 200);
  assert.equal(lib.hp(25, 800), 200);

  // fontScale & moderateVerticalScale
  assert.equal(lib.fontScale(16, undefined, 390), 16);
  assert.equal(lib.fs(16, undefined, 390), 16);
  assert.equal(lib.fontScale(0, undefined, 320), 0);
  assert.equal(lib.fontScale(-4, undefined, 320), 0);
  assert.equal(lib.fontScale(8, undefined, 320) >= 6, true);
  assert.ok(lib.fontScale(12, undefined, 320) >= lib.MIN_FONT_SIZE);
  assert.ok(lib.fontScale(16, undefined, 360) < 16);
  assert.ok(lib.fontScale(16, undefined, 320) < lib.fontScale(16, undefined, 360));
  assert.equal(lib.moderateVerticalScale(48, 0.25, 844), 48);
  assert.equal(lib.mvs(48, 0.3, 568) > lib.vs(48, 568), true);
  assert.equal(lib.getShortSide(844, 390), 390);
  assert.equal(lib.getShortSide(390, 0), 390);
  assert.equal(lib.getShortSide(0, 0), 0);
});

test("breakpoints and device helpers", () => {
  assert.equal(lib.getDeviceType(320), "small-phone");
  assert.equal(lib.getDeviceType(360), "small-phone");
  assert.equal(lib.getDeviceType(390), "phone");
  assert.equal(lib.getDeviceType(640), "fold");
  assert.equal(lib.getDeviceType(768), "tablet");
  // Landscape phone uses shorter dimension so it remains a phone, not a tablet
  assert.equal(lib.getDeviceType(844, 390), "phone");
  assert.equal(lib.getDeviceType(640, 360), "small-phone");
  assert.equal(lib.getDeviceType(841, 673), "fold");

  assert.equal(lib.getLayoutSize(390), "compact");
  assert.equal(lib.getLayoutSize(700), "medium");
  assert.equal(lib.getLayoutSize(1024), "expanded");

  assert.equal(lib.getColumns(390), 1);
  assert.equal(lib.getColumns(700), 2);
  assert.equal(lib.getColumns(1000), 3);
  assert.equal(lib.getColumns(1400), 4);

  mockState.width = 844;
  mockState.height = 390;
  assert.equal(lib.IS_PHONE(), true);
  assert.equal(lib.IS_TABLET(), false);
  assert.equal(lib.IS_LANDSCAPE(), true);

  mockState.width = 820;
  mockState.height = 1180;
  assert.equal(lib.IS_TABLET(), true);
  assert.equal(lib.IS_PHONE(), false);
  assert.equal(lib.IS_PORTRAIT(), true);
  assert.equal(lib.IS_LANDSCAPE(), false);

  mockState.width = 1180;
  mockState.height = 820;
  assert.equal(lib.IS_LANDSCAPE(), true);
  assert.equal(lib.IS_PORTRAIT(), false);
});

test("createTokens applies device multipliers across small phone, phone, fold, and tablet", () => {
  const smallPhoneTokens = lib.createTokens({
    ms: (size) => size,
    vs: (size) => size,
    isTablet: false,
    isFold: false,
    isPhone: false,
    isSmallPhone: true,
  });

  const phoneTokens = lib.createTokens({
    ms: (size) => size,
    vs: (size) => size,
    isTablet: false,
    isFold: false,
    isPhone: true,
    isSmallPhone: false,
  });

  const foldTokens = lib.createTokens({
    ms: (size) => size,
    vs: (size) => size,
    isTablet: false,
    isFold: true,
    isPhone: false,
    isSmallPhone: false,
  });

  const tabletTokens = lib.createTokens({
    ms: (size) => size,
    vs: (size) => size,
    isTablet: true,
    isFold: false,
    isPhone: false,
    isSmallPhone: false,
  });

  assert.ok(smallPhoneTokens.font.md < phoneTokens.font.md);
  assert.ok(smallPhoneTokens.spacing.lg < phoneTokens.spacing.lg);
  assert.equal(phoneTokens.font.md, 16);
  assert.equal(foldTokens.font.md, 18); // Math.round(16 * 1.12)
  assert.equal(tabletTokens.font.md, 20); // 16 * 1.25
  assert.equal(phoneTokens.button.md, 48);
  assert.equal(tabletTokens.button.md, 55); // Math.round(48 * 1.15)
  assert.equal(tabletTokens.radius.full, 999);
});

test("useResponsive scales fonts, spacing, and controls cleanly across every device", () => {
  const measure = (width, height) => {
    mockState.width = width;
    mockState.height = height;
    return lib.useResponsive();
  };

  const se1 = measure(320, 568);
  const smallAndroid = measure(360, 640);
  const compactPhone = measure(375, 667);
  const basePhone = measure(390, 844);
  const largePhone = measure(430, 932);
  const landscapePhone = measure(844, 390);
  const fold = measure(673, 841);
  const tablet = measure(820, 1180);
  const zeroViewport = measure(0, 0);

  // Small screens scale typography & spacing down without hurting legibility or touch targets
  assert.equal(se1.tokens.font.xs, 11);
  assert.equal(se1.tokens.font.md, 14);
  assert.equal(se1.tokens.font["4xl"], 36);
  assert.equal(se1.tokens.spacing.lg, 14);
  assert.ok(se1.tokens.button.sm >= 36);
  assert.ok(se1.tokens.button.md >= 42);

  assert.equal(smallAndroid.tokens.font.md, 15);
  assert.ok(smallAndroid.tokens.font["4xl"] < basePhone.tokens.font["4xl"]);
  assert.ok(smallAndroid.tokens.spacing.lg < basePhone.tokens.spacing.lg);

  assert.equal(compactPhone.tokens.font.md, 16);

  // Base 390x844 preserves exact reference design tokens
  assert.equal(basePhone.tokens.font.xs, 12);
  assert.equal(basePhone.tokens.font.md, 16);
  assert.equal(basePhone.tokens.font["4xl"], 42);
  assert.equal(basePhone.tokens.spacing.lg, 16);
  assert.equal(basePhone.tokens.button.md, 48);

  // Monotonic progression across device sizes
  assert.ok(se1.tokens.font.md < smallAndroid.tokens.font.md);
  assert.ok(smallAndroid.tokens.font.md < basePhone.tokens.font.md);
  assert.ok(basePhone.tokens.font.md <= largePhone.tokens.font.md);
  assert.ok(largePhone.tokens.font.md < fold.tokens.font.md);
  assert.ok(fold.tokens.font.md < tablet.tokens.font.md);

  // Rotating a phone to landscape keeps deviceType="phone" and avoids tablet font inflation
  assert.equal(landscapePhone.deviceType, "phone");
  assert.equal(landscapePhone.isTablet, false);
  assert.equal(landscapePhone.isLandscape, true);
  assert.equal(landscapePhone.layoutSize, "medium");
  assert.equal(landscapePhone.columns, 2);
  assert.equal(landscapePhone.tokens.font.md, basePhone.tokens.font.md);
  assert.ok(landscapePhone.tokens.button.md >= 42);

  // Zero-dimension fallback remains safe and bounded
  assert.equal(zeroViewport.tokens.font.xs, 11);
  assert.ok(zeroViewport.tokens.button.sm >= 36);
  assert.equal(zeroViewport.maxContentWidth, 0);
});

test("createTheme, extendTheme, createThemePair, and buildFluidTheme connect theme to fluid tokens", () => {
  const customDark = lib.createTheme({
    name: "cyberpunk",
    scheme: "dark",
    fontFamily: "SpaceMono",
    colors: {
      primary: "#ff003c",
      accent: "#00fff9",
      neonGlow: "#39ff14",
    },
  });

  assert.equal(customDark.name, "cyberpunk");
  assert.equal(customDark.scheme, "dark");
  assert.equal(customDark.colors.primary, "#ff003c");
  assert.equal(customDark.colors.neonGlow, "#39ff14");
  // Inherits dark background from defaultDarkColors
  assert.equal(customDark.colors.background, lib.defaultDarkColors.background);

  const extended = lib.extendTheme(customDark, {
    name: "cyberpunk-v2",
    colors: { primary: "#ffbe0b" },
    styleOverrides: ({ colors }) => ({
      ButtonPrimary: { backgroundColor: colors.accent },
    }),
  });

  assert.equal(extended.name, "cyberpunk-v2");
  assert.equal(extended.colors.primary, "#ffbe0b");
  assert.equal(extended.colors.neonGlow, "#39ff14");
  assert.equal(extended.fontFamily, "SpaceMono");

  const [oceanLight, oceanDark] = lib.createThemePair({
    name: "ocean",
    shared: { primary: "#0284c7" },
    light: { background: "#f0f9ff" },
    dark: { background: "#082f49" },
  });
  assert.equal(oceanLight.scheme, "light");
  assert.equal(oceanDark.scheme, "dark");
  assert.equal(oceanLight.colors.primary, "#0284c7");
  assert.equal(oceanDark.colors.background, "#082f49");

  // Build fluid theme for a phone vs tablet and verify styles scale dynamically
  const phoneResponsive = {
    width: 390,
    height: 844,
    isLandscape: false,
    isPortrait: true,
    deviceType: "phone",
    layoutSize: "compact",
    isSmallPhone: false,
    isPhone: true,
    isFold: false,
    isTablet: false,
    isCompact: true,
    isMedium: false,
    isExpanded: false,
    columns: 1,
    scale: (n) => n,
    vs: (n) => n,
    ms: (n) => n,
    wp: (p) => (390 * p) / 100,
    hp: (p) => (844 * p) / 100,
    maxContentWidth: 358,
    maxFormWidth: 358,
    tokens: lib.createTokens({
      ms: (n) => n,
      vs: (n) => n,
      isTablet: false,
      isFold: false,
      isPhone: true,
      isSmallPhone: false,
    }),
  };

  const tabletResponsive = {
    ...phoneResponsive,
    width: 820,
    height: 1180,
    deviceType: "tablet",
    layoutSize: "medium",
    isPhone: false,
    isTablet: true,
    isCompact: false,
    isMedium: true,
    columns: 2,
    tokens: lib.createTokens({
      ms: (n) => n,
      vs: (n) => n,
      isTablet: true,
      isFold: false,
      isPhone: false,
      isSmallPhone: false,
    }),
  };

  const phoneFluid = lib.buildFluidTheme(extended, phoneResponsive);
  const tabletFluid = lib.buildFluidTheme(extended, tabletResponsive, {
    primary: "#10b981",
  });

  assert.equal(phoneFluid.styles.H1.fontSize, phoneFluid.tokens.font["4xl"]);
  assert.equal(tabletFluid.styles.H1.fontSize, tabletFluid.tokens.font["4xl"]);
  assert.ok(tabletFluid.styles.H1.fontSize > phoneFluid.styles.H1.fontSize);
  assert.equal(tabletFluid.styles.Text.fontFamily, "SpaceMono");
  assert.equal(tabletFluid.colors.primary, "#10b981");
  // styleOverrides applied
  assert.equal(tabletFluid.styles.ButtonPrimary.backgroundColor, "#00fff9");
  // Spacer utilities generated dynamically from tokens
  assert.equal(phoneFluid.styles.p3.padding, phoneFluid.spacing[3]);
  assert.equal(tabletFluid.styles.p3.padding, tabletFluid.spacing[3]);
  assert.ok(tabletFluid.styles.p3.padding > phoneFluid.styles.p3.padding);
  assert.equal(phoneFluid.styles.col.col6.width, "50%");

  // Extended background & text helpers
  assert.equal(tabletFluid.styles.background.accent.backgroundColor, "#00fff9");
  assert.equal(tabletFluid.styles.background.transparent.backgroundColor, "transparent");
  assert.equal(tabletFluid.styles.text.default.color, tabletFluid.colors.text);
  assert.equal(tabletFluid.styles.text.secondary.color, tabletFluid.colors.secondary);
  assert.equal(tabletFluid.styles.Code.backgroundColor, tabletFluid.colors.surface);

  // Typography lineHeight & layout style polish
  assert.ok(phoneFluid.styles.Text.lineHeight > phoneFluid.styles.Text.fontSize);
  assert.ok(phoneFluid.styles.H1.lineHeight > phoneFluid.styles.H1.fontSize);
  assert.equal(phoneFluid.styles.text.small.lineHeight, Math.round(phoneFluid.tokens.font.sm * 1.4));
  assert.equal(phoneFluid.styles.Button.minHeight, phoneFluid.tokens.button.lg);
  assert.equal(phoneFluid.styles.Label.alignSelf, "flex-start");
  assert.equal(phoneFluid.styles.Tag.alignSelf, "flex-start");
  assert.equal(phoneFluid.styles.col.grow.width, "auto");
  assert.equal(phoneFluid.styles.col.auto.width, "auto");

  // mergeThemeColors ignores undefined values
  const merged = lib.mergeThemeColors(lib.defaultLightColors, {
    primary: "#123456",
    accent: undefined,
  });
  assert.equal(merged.primary, "#123456");
  assert.equal(merged.accent, lib.defaultLightColors.accent);
});
