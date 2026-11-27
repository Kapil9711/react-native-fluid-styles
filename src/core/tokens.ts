import type { ResponsiveAPI, ResponsiveTokens } from "../types";

/**
 * Generates a complete set of rounded {@link ResponsiveTokens} from a responsive context.
 *
 * Continuous scaling is handled first by `ms()` / `vs()`, and tablet-specific
 * multipliers are applied afterward (`1.25x` font & spacing, `1.2x` icons & avatars,
 * `1.15x` controls & radii) so UI elements remain legible and comfortable on larger screens.
 *
 * @param r - Subset of {@link ResponsiveAPI} providing scaling functions and device flags.
 * @returns Rounded design tokens for typography, spacing, controls, icons, avatars, and cards.
 */
export function createTokens(
  r: Pick<
    ResponsiveAPI,
    "ms" | "vs" | "isTablet" | "isFold" | "isPhone" | "isSmallPhone"
  >,
): ResponsiveTokens {
  const fontMultiplier = r.isTablet ? 1.25 : 1;
  const spacingMultiplier = r.isTablet ? 1.25 : 1;
  const iconMultiplier = r.isTablet ? 1.2 : 1;
  const controlMultiplier = r.isTablet ? 1.15 : 1;
  const avatarMultiplier = r.isTablet ? 1.2 : 1;
  const radiusMultiplier = r.isTablet ? 1.15 : 1;

  const f = (size: number) => Math.round(r.ms(size) * fontMultiplier);
  const s = (size: number) => Math.round(r.ms(size) * spacingMultiplier);
  const icon = (size: number) => Math.round(r.ms(size) * iconMultiplier);
  const control = (size: number) => Math.round(r.vs(size) * controlMultiplier);
  const avatar = (size: number) => Math.round(r.ms(size) * avatarMultiplier);
  const radius = (size: number) => Math.round(r.ms(size) * radiusMultiplier);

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
