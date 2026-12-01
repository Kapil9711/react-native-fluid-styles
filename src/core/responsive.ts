import { Dimensions, PixelRatio } from "react-native";

/** Reference design width (iPhone 14 / 390dp). */
export const BASE_WIDTH = 390;

/** Reference design height (iPhone 14 / 844dp). */
export const BASE_HEIGHT = 844;

/** Minimum effective width used when computing clamped horizontal scales. */
export const MIN_SCALE_WIDTH = 320;

/** Maximum effective width used when computing clamped horizontal scales. */
export const MAX_SCALE_WIDTH = 420;

/** Minimum effective height used when computing clamped vertical scales. */
export const MIN_SCALE_HEIGHT = 568;

/** Maximum effective height used when computing clamped vertical scales. */
export const MAX_SCALE_HEIGHT = 932;

/** Minimum readable font floor (dp) enforced by {@link fontScale} for standard text sizes. */
export const MIN_FONT_SIZE = 11;

/** Default damping factor used when downscaling typography below {@link BASE_WIDTH}. */
const FONT_DOWNSCALE_FACTOR = 0.75;

/** Default damping factor used when upscaling typography above {@link BASE_WIDTH}. */
const FONT_UPSCALE_FACTOR = 0.25;

const getWindow = () => Dimensions.get("window");

/**
 * Returns the current window width in density-independent pixels (dp).
 *
 * Non-reactive: prefer {@link useResponsive} inside React components.
 */
export const SCREEN_WIDTH = (): number => getWindow().width;

/**
 * Returns the current window height in density-independent pixels (dp).
 *
 * Non-reactive: prefer {@link useResponsive} inside React components.
 */
export const SCREEN_HEIGHT = (): number => getWindow().height;

/**
 * Clamps a numeric `value` between `min` and `max` (inclusive).
 *
 * @param value - Input value to constrain.
 * @param min - Lower bound.
 * @param max - Upper bound.
 * @returns The clamped number.
 */
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

/**
 * Returns the shorter positive dimension for a viewport (`width`, `height`),
 * falling back to whichever dimension is positive when the other is `0`.
 */
export const getShortSide = (
  width: number = SCREEN_WIDTH(),
  height: number = SCREEN_HEIGHT(),
): number => {
  if (width > 0 && height > 0) {
    return Math.min(width, height);
  }

  return Math.max(width, height, 0);
};

/**
 * Clamps `width` to `[MIN_SCALE_WIDTH, MAX_SCALE_WIDTH]` (`320`–`420`) so
 * scaling stays proportional on phones without over-inflating on tablets.
 *
 * @param width - Window width in dp (defaults to current window width).
 */
export const getEffectiveWidth = (width: number = SCREEN_WIDTH()): number => {
  return clamp(width, MIN_SCALE_WIDTH, MAX_SCALE_WIDTH);
};

/**
 * Clamps `height` to `[MIN_SCALE_HEIGHT, MAX_SCALE_HEIGHT]` (`568`–`932`) so
 * vertical scaling stays balanced across short and tall screens.
 *
 * @param height - Window height in dp (defaults to current window height).
 */
export const getEffectiveHeight = (height: number = SCREEN_HEIGHT()): number => {
  return clamp(height, MIN_SCALE_HEIGHT, MAX_SCALE_HEIGHT);
};

/**
 * Scales `size` linearly against {@link BASE_WIDTH} (`390`) using the clamped
 * effective width.
 *
 * @param size - Base size in dp designed for a 390dp-wide screen.
 * @param width - Optional window width override.
 * @returns Scaled size in dp.
 */
export const scale = (size: number, width: number = SCREEN_WIDTH()): number => {
  return (getEffectiveWidth(width) / BASE_WIDTH) * size;
};

/** Shorthand alias for {@link scale}. */
export const s = scale;

/**
 * Scales `size` vertically against {@link BASE_HEIGHT} (`844`) using the clamped
 * effective height.
 *
 * @param size - Base vertical size in dp designed for an 844dp-tall screen.
 * @param height - Optional window height override.
 * @returns Scaled vertical size in dp.
 */
export const verticalScale = (
  size: number,
  height: number = SCREEN_HEIGHT(),
): number => {
  return (getEffectiveHeight(height) / BASE_HEIGHT) * size;
};

/** Shorthand alias for {@link verticalScale}. */
export const vs = verticalScale;

/**
 * Applies damped horizontal scaling to `size`. Useful for font sizes, padding,
 * and radii where full linear scaling would be too aggressive.
 *
 * @param size - Base size in dp.
 * @param factor - Damping factor between `0` (no scaling) and `1` (full {@link scale}). Defaults to `0.25`.
 * @param width - Optional window width override.
 * @returns Moderately scaled size in dp.
 */
export const moderateScale = (
  size: number,
  factor = 0.25,
  width: number = SCREEN_WIDTH(),
): number => {
  return size + (scale(size, width) - size) * factor;
};

/** Shorthand alias for {@link moderateScale}. */
export const ms = moderateScale;

/**
 * Applies damped vertical scaling to `size`. Useful for interactive control
 * heights (buttons, inputs) so touch targets stay usable on shorter screens.
 *
 * @param size - Base vertical size in dp.
 * @param factor - Damping factor between `0` (no scaling) and `1` (full {@link verticalScale}). Defaults to `0.25`.
 * @param height - Optional window height override.
 * @returns Moderately scaled vertical size in dp.
 */
export const moderateVerticalScale = (
  size: number,
  factor = 0.25,
  height: number = SCREEN_HEIGHT(),
): number => {
  return size + (verticalScale(size, height) - size) * factor;
};

/** Shorthand alias for {@link moderateVerticalScale}. */
export const mvs = moderateVerticalScale;

/**
 * Applies balanced typography scaling across compact and large screens.
 *
 * Below {@link BASE_WIDTH} (`390dp`), applies a stronger downscale factor (`0.75`
 * by default) so headings and body copy do not appear oversized on `320–360dp`
 * screens, while preserving a readability floor of {@link MIN_FONT_SIZE} (`11dp`,
 * or `size` if already smaller). Above `BASE_WIDTH`, uses gentle `0.25` damping.
 *
 * @param size - Base font size in dp.
 * @param factor - Optional damping factor override.
 * @param width - Optional window width override.
 * @returns Scaled font size in dp.
 */
export const fontScale = (
  size: number,
  factor?: number,
  width: number = SCREEN_WIDTH(),
): number => {
  if (size <= 0) {
    return 0;
  }

  const effectiveWidth = getEffectiveWidth(width);
  const resolvedFactor =
    factor ??
    (effectiveWidth < BASE_WIDTH ? FONT_DOWNSCALE_FACTOR : FONT_UPSCALE_FACTOR);
  const scaled = moderateScale(size, resolvedFactor, effectiveWidth);

  return Math.max(Math.min(size, MIN_FONT_SIZE), scaled);
};

/** Shorthand alias for {@link fontScale}. */
export const fs = fontScale;

/**
 * Converts a percentage of the window width (`0`–`100`) into density-independent
 * pixels rounded to the nearest physical device pixel.
 *
 * @param percent - Percentage of window width.
 * @param width - Optional window width override.
 */
export const widthPercentage = (
  percent: number,
  width: number = SCREEN_WIDTH(),
): number => {
  return PixelRatio.roundToNearestPixel((width * percent) / 100);
};

/** Shorthand alias for {@link widthPercentage}. */
export const wp = widthPercentage;

/**
 * Converts a percentage of the window height (`0`–`100`) into density-independent
 * pixels rounded to the nearest physical device pixel.
 *
 * @param percent - Percentage of window height.
 * @param height - Optional window height override.
 */
export const heightPercentage = (
  percent: number,
  height: number = SCREEN_HEIGHT(),
): number => {
  return PixelRatio.roundToNearestPixel((height * percent) / 100);
};

/** Shorthand alias for {@link heightPercentage}. */
export const hp = heightPercentage;
