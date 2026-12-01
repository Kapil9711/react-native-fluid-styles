import { Dimensions } from "react-native";

/**
 * Device form-factor classification based on window width:
 * - `"small-phone"`: `width <= 360`
 * - `"phone"`: `360 < width < 600`
 * - `"fold"`: `600 <= width < 768`
 * - `"tablet"`: `width >= 768`
 */
export type DeviceType = "small-phone" | "phone" | "fold" | "tablet";

/**
 * Adaptive layout width class based on Material Design window size classes:
 * - `"compact"`: `width < 600`
 * - `"medium"`: `600 <= width < 900`
 * - `"expanded"`: `width >= 900`
 */
export type LayoutSize = "compact" | "medium" | "expanded";

/**
 * Returns the current window width in density-independent pixels (dp).
 */
export function getScreenWidth(): number {
  return Dimensions.get("window").width;
}

/**
 * Returns the current window height in density-independent pixels (dp).
 */
export function getScreenHeight(): number {
  return Dimensions.get("window").height;
}

/**
 * Returns the shorter positive dimension when both `width` and `height` are
 * available, so device form-factor classification remains stable across rotation.
 */
function resolveDeviceReferenceWidth(width?: number, height?: number): number {
  const w = width ?? getScreenWidth();
  const h = width === undefined ? (height ?? getScreenHeight()) : height;

  if (h !== undefined && w > 0 && h > 0) {
    return Math.min(w, h);
  }

  return w > 0 ? w : (h ?? 0);
}

/**
 * Determines the {@link DeviceType} for a given viewport.
 *
 * When `height` is provided (or omitted together with `width`), the shorter
 * positive dimension is used so a phone rotated to landscape is not misclassified
 * as a tablet. Passing only `width` classifies directly against `width`.
 *
 * @param width - Window width in dp (defaults to current window width).
 * @param height - Optional window height in dp (defaults to current window height when `width` is omitted).
 */
export function getDeviceType(width?: number, height?: number): DeviceType {
  const reference = resolveDeviceReferenceWidth(width, height);

  if (reference <= 360) {
    return "small-phone";
  }

  if (reference < 600) {
    return "phone";
  }

  if (reference < 768) {
    return "fold";
  }

  return "tablet";
}

/**
 * Determines the {@link LayoutSize} class for a given `width`.
 *
 * @param width - Window width in dp (defaults to current window width).
 */
export function getLayoutSize(width: number = getScreenWidth()): LayoutSize {
  if (width < 600) {
    return "compact";
  }

  if (width < 900) {
    return "medium";
  }

  return "expanded";
}

/**
 * Returns the recommended number of grid columns for a given `width`:
 * - `< 600`: `1`
 * - `600–899`: `2`
 * - `900–1199`: `3`
 * - `>= 1200`: `4`
 *
 * @param width - Window width in dp (defaults to current window width).
 */
export function getColumns(width: number = getScreenWidth()): number {
  if (width < 600) {
    return 1;
  }

  if (width < 900) {
    return 2;
  }

  if (width < 1200) {
    return 3;
  }

  return 4;
}

/**
 * Non-reactive device helper.
 *
 * Returns `true` when the current window width qualifies as a tablet (`>= 768`).
 */
export function IS_TABLET(): boolean {
  return getDeviceType() === "tablet";
}

/**
 * Non-reactive device helper.
 *
 * Returns `true` when the current window width qualifies as a foldable (`600 <= width < 768`).
 */
export function IS_FOLD(): boolean {
  return getDeviceType() === "fold";
}

/**
 * Non-reactive device helper.
 *
 * Returns `true` when the current window width qualifies as a standard phone (`360 < width < 600`).
 */
export function IS_PHONE(): boolean {
  return getDeviceType() === "phone";
}

/**
 * Non-reactive device helper.
 *
 * Returns `true` when the current window width qualifies as a small phone (`<= 360`).
 */
export function IS_SMALL_PHONE(): boolean {
  return getDeviceType() === "small-phone";
}

/**
 * Non-reactive orientation helper.
 *
 * Returns `true` when the current window width is greater than its height.
 */
export function IS_LANDSCAPE(): boolean {
  const { width, height } = Dimensions.get("window");

  return width > height;
}

/**
 * Non-reactive orientation helper.
 *
 * Returns `true` when the current window height is greater than or equal to its width.
 */
export function IS_PORTRAIT(): boolean {
  const { width, height } = Dimensions.get("window");

  return height >= width;
}
