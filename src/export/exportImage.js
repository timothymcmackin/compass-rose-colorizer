import { PANELS, LEADING_EDGE, VIEWBOX } from "../kite/panels.js";
import { HEX_BY_NAME, DEFAULT_COLOR } from "../kite/palette.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/** A standalone SVG document of the colored kite (no background). */
export function buildSvgString(colors, { hideOutlines = false } = {}) {
  const { x, y, width, height } = VIEWBOX;
  const stroke = hideOutlines ? "none" : "#000000";
  const paths = PANELS.map((p) => {
    const fill = HEX_BY_NAME[colors[p.id] || DEFAULT_COLOR];
    const transform = p.transform ? ` transform="${esc(p.transform)}"` : "";
    return `  <path id="${p.id}" d="${esc(p.d)}"${transform} fill="${fill}" stroke="${stroke}"/>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}" width="${width}" height="${height}">
  <polygon points="${esc(LEADING_EDGE.points)}" transform="${esc(LEADING_EDGE.transform)}" fill="#000000"/>
${paths}
</svg>
`;
}

/** e.g. "compass-rose-20261222-1430" */
export function timestampedName(date = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `compass-rose-${date.getFullYear()}${p(date.getMonth() + 1)}${p(
    date.getDate(),
  )}-${p(date.getHours())}${p(date.getMinutes())}`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load image: ${src}`));
    img.src = src;
  });
}

export function downloadSvg(colors, options) {
  const blob = new Blob([buildSvgString(colors, options)], {
    type: "image/svg+xml",
  });
  triggerDownload(blob, `${timestampedName()}.svg`);
}

/**
 * Renders the kite to a PNG at 2x the SVG's size and downloads it.
 * @param {string|null} backgroundSrc URL of a background image, or null for
 *   a transparent background.
 */
export async function downloadPng(colors, { hideOutlines, backgroundSrc }) {
  const scale = 2;
  const pad = 0.06; // fraction of the canvas left empty around the kite
  const width = VIEWBOX.width * scale;
  const height = VIEWBOX.height * scale;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * (1 + 2 * pad));
  canvas.height = Math.round(height * (1 + 2 * pad));
  const ctx = canvas.getContext("2d");

  if (backgroundSrc) {
    const bg = await loadImage(backgroundSrc);
    // Scale to cover the whole canvas, cropping the overflow (like CSS "cover").
    const s = Math.max(canvas.width / bg.width, canvas.height / bg.height);
    const w = bg.width * s;
    const h = bg.height * s;
    ctx.drawImage(bg, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }

  const svgBlob = new Blob([buildSvgString(colors, { hideOutlines })], {
    type: "image/svg+xml",
  });
  const svgUrl = URL.createObjectURL(svgBlob);
  try {
    const kite = await loadImage(svgUrl);
    ctx.drawImage(kite, width * pad, height * pad, width, height);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  const png = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  triggerDownload(png, `${timestampedName()}.png`);
}
