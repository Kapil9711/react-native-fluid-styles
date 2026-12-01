import type { ResponsiveAPI, ResponsiveTokens } from "../types";
import {
  BASE_WIDTH,
  getEffectiveWidth,
  getShortSide,
  moderateScale,
  moderateVerticalScale,
} from "./responsive";

const SPACING_DOWNSCALE_FACTOR = 0.6;
const SPACING_UPSCALE_FACTOR = 0.25;
const CONTROL_VERTICAL_FACTOR = 0.3;
const MIN_CONTROL_HEIGHT = 36;

type CreateTokensInput = Pick<
  ResponsiveAPI,
  "ms" | "vs" | "isTablet" | "isFold" | "isPhone" | "isSmallPhone"
> &
  Partial<Pick<ResponsiveAPI, "fs" | "mvs" | "width" | "height">>;

/**
 * Generates a complete set of rounded {@link ResponsiveTokens} from a responsive context.
 *
 * Typography uses balanced font scaling (`fs`, or `ms` with a small-phone fallback),
 * layout spacing scales proportionally down on narrow screens (`0.6` damping below
 * `390dp`), interactive controls use damped vertical scaling with touch-target floors,
 * and foldable (`1.08x–1.12x`) and tablet (`1.15x–1.25x`) multipliers keep proportions
 * comfortable across larger viewports.
 *
 * @param r - Subset of {@link ResponsiveAPI} providing scaling functions and device flags.
 * @returns Rounded design tokens for typography, spacing, controls, icons, avatars, and cards.
 */
export function createTokens(r: CreateTokensInput): ResponsiveTokens {
  const fontMultiplier = r.isTablet ? 1.25 : r.isFold ? 1.12 : 1;
  const spacingMultiplier = r.isTablet ? 1.25 : r.isFold ? 1.12 : 1;
  const iconMultiplier = r.isTablet ? 1.2 : r.isFold ? 1.1 : 1;
  const controlMultiplier = r.isTablet ? 1.15 : r.isFold ? 1.08 : 1;
  const avatarMultiplier = r.isTablet ? 1.2 : r.isFold ? 1.1 : 1;
  const radiusMultiplier = r.isTablet ? 1.15 : r.isFold ? 1.08 : 1;

  const shortSide =
    r.width !== undefined
      ? getShortSide(r.width, r.height ?? r.width)
      : undefined;

  const scaleSpacingBase = (size: number): number => {
    if (shortSide !== undefined) {
      const effectiveWidth = getEffectiveWidth(shortSide);
      const factor =
        effectiveWidth < BASE_WIDTH
          ? SPACING_DOWNSCALE_FACTOR
          : SPACING_UPSCALE_FACTOR;
      return moderateScale(size, factor, effectiveWidth);
    }

    // Fallback when caller omits dimensions and passes custom `ms` (e.g. unit mocks).
    return r.ms(size) * (r.isSmallPhone ? 0.92 : 1);
  };

  const scaleFontBase = (size: number): number => {
    if (r.fs) {
      return r.fs(size);
    }

    return r.ms(size) * (r.isSmallPhone ? 0.9 : 1);
  };

  const scaleControlBase = (size: number): number => {
    if (r.mvs) {
      return r.mvs(size, CONTROL_VERTICAL_FACTOR);
    }

    if (r.height !== undefined) {
      return moderateVerticalScale(size, CONTROL_VERTICAL_FACTOR, r.height);
    }

    return r.vs(size);
  };

  const f = (size: number) => Math.round(scaleFontBase(size) * fontMultiplier);
  const s = (size: number) =>
    Math.round(scaleSpacingBase(size) * spacingMultiplier);
  const icon = (size: number) =>
    Math.round(scaleSpacingBase(size) * iconMultiplier);
  const control = (size: number) =>
    Math.max(
      Math.min(size, MIN_CONTROL_HEIGHT),
      Math.round(scaleControlBase(size) * controlMultiplier),
    );
  const avatar = (size: number) =>
    Math.round(scaleSpacingBase(size) * avatarMultiplier);
  const radius = (size: number) =>
    Math.round(scaleSpacingBase(size) * radiusMultiplier);

  return {
    font: {
      xs: f(12),
      sm: f(14),
      md: f(16),
      lg: f(18),
      xl: f(22),
      "2xl": f(28),
      "3xl": f(34),
      "4xl": f(42),
      "5xl": f(48),
      "6xl": f(56),
    },
    spacing: {
      xs: s(4),
      sm: s(8),
      md: s(12),
      lg: s(16),
      xl: s(20),
      "2xl": s(24),
      "3xl": s(32),
      "4xl": s(40),
    },
    padding: {
      xs: s(4),
      sm: s(8),
      md: s(12),
      lg: s(16),
      xl: s(20),
      "2xl": s(24),
      "3xl": s(32),
    },
    margin: {
      xs: s(4),
      sm: s(8),
      md: s(12),
      lg: s(16),
      xl: s(20),
      "2xl": s(24),
      "3xl": s(32),
      "4xl": s(44),
      "5xl": s(52),
    },
    radius: {
      xs: radius(4),
      sm: radius(8),
      md: radius(12),
      lg: radius(16),
      xl: radius(20),
      "2xl": radius(28),
      full: 999,
    },
    icon: {
      xs: icon(12),
      sm: icon(16),
      md: icon(20),
      lg: icon(24),
      xl: icon(32),
      "2xl": icon(40),
    },
    button: {
      sm: control(40),
      md: control(48),
      lg: control(56),
      xl: control(64),
    },
    input: {
      xs: control(40),
      sm: control(44),
      md: control(52),
      lg: control(58),
      xl: control(64),
    },
    avatar: {
      sm: avatar(32),
      md: avatar(48),
      lg: avatar(64),
      xl: avatar(80),
      "2xl": avatar(120),
    },
    card: {
      radius: radius(24),
      padding: s(16),
    },
  };
}
