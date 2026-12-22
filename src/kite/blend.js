// Color of two translucent Icarex layers seen with light behind them.
//
// Light passing through two colored filters is multiplied channel by channel.
// Multiplying sRGB values is close to multiplying linear light, because the
// sRGB curve is close to a power function, so no conversion is needed.

/**
 * Extra light lost in the second layer of fabric, so that white crossing
 * white shows as a light gray. 1 = no extra loss; lower = darker crossings.
 */
export const OVERLAP_DIMMING = 0.85;

const toRgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};

const toHex = (rgb) =>
  "#" +
  rgb
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

/** The color where two strips with colors `hexA` and `hexB` cross. */
export function overlapHex(hexA, hexB) {
  const a = toRgb(hexA);
  const b = toRgb(hexB);
  return toHex(a.map((v, i) => v * b[i] * OVERLAP_DIMMING));
}
