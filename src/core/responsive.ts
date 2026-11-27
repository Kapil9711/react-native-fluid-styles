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
