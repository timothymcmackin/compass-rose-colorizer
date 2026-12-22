// Derived geometry for drawing where strips cross.
//
// Each horizontal strip is drawn in panels.js as several separate pieces along
// one line. The gaps between the pieces are where a vertical strip passes over
// it (the woven look). The full, unbroken strip intersected with a vertical
// strip is where the two cross, whichever one is on top.

import { PANELS } from "./panels.js";

/**
 * Splits path data into pieces (subpaths), each a list of [x, y] points.
 * Handles the commands used in panels.js: m/M, l/L, c/C (endpoints only), z/Z.
 */
export function parseSubpaths(d) {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g);
  const pieces = [];
  let i = 0;
  let cmd = null;
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let current = null;
  const num = () => parseFloat(tokens[i++]);

  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const relative = cmd === cmd.toLowerCase();
    switch (cmd.toLowerCase()) {
      case "z":
        x = startX;
        y = startY;
        current = null;
        break;
      case "m": {
        const a = num();
        const b = num();
        x = relative ? x + a : a;
        y = relative ? y + b : b;
        startX = x;
        startY = y;
        current = [[x, y]];
        pieces.push(current);
        cmd = relative ? "l" : "L"; // extra pairs after m are line-tos
        break;
      }
      case "l": {
        const a = num();
        const b = num();
        x = relative ? x + a : a;
        y = relative ? y + b : b;
        current.push([x, y]);
        break;
      }
      case "c": {
        i += 4; // skip control points
        const a = num();
        const b = num();
        x = relative ? x + a : a;
        y = relative ? y + b : b;
        current.push([x, y]);
        break;
      }
      default:
        throw new Error(`Unsupported path command: ${cmd}`);
    }
  }
  return pieces;
}

const centroid = (pts) => [
  pts.reduce((s, p) => s + p[0], 0) / pts.length,
  pts.reduce((s, p) => s + p[1], 0) / pts.length,
];

/** Smallest convex polygon that encloses all the points (monotone chain). */
export function convexHull(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const out = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) {
        out.pop();
      }
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(pts), ...half([...pts].reverse())];
}

const toPathData = (points) =>
  "M " +
  points.map((p) => `${+p[0].toFixed(3)},${+p[1].toFixed(3)}`).join(" L ") +
  " Z";

/**
 * The full, unbroken horizontal strip as a polygon. Each strip is a straight
 * band, so the convex hull of all its pieces is the band from end to end,
 * including the gaps where vertical strips pass over it.
 */
export function fullStripPolygon(panel) {
  return convexHull(parseSubpaths(panel.d).flat());
}

export const isVertical = (panel) => /^[LR]-vert/.test(panel.id);
export const isHorizontal = (panel) => /^[LR]-horiz/.test(panel.id);

/** Path data of each full horizontal strip, keyed by panel id. */
export const FULL_STRIP_D = Object.fromEntries(
  PANELS.filter(isHorizontal).map((p) => [
    p.id,
    toPathData(fullStripPolygon(p)),
  ]),
);

/**
 * The two wings. Each wing's panels share one transform (the right wing is a
 * mirrored copy of the left), so they are drawn in one <g> with it.
 */
export const WINGS = ["L", "R"].map((side) => {
  const panels = PANELS.filter((p) => p.id.startsWith(`${side}-`));
  return {
    side,
    transform: panels[0].transform,
    verticals: panels.filter(isVertical),
    horizontals: panels.filter(isHorizontal),
  };
});

export const CENTER = PANELS.find((p) => p.id === "center");

/** True if point [x, y] is inside the polygon (ray casting). */
export function pointInPolygon([x, y], polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export { centroid };
