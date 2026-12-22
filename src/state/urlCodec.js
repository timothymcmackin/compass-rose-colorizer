// Encodes a design into the URL hash so a link can reopen it.
//
// Format:  #v1.<one character per panel>[.bg=<background id>][.ov=0]
// Each character is the panel's index into PALETTE, written in base 36,
// in PANEL_ORDER order. ".ov=0" means backlit overlaps are turned off; links
// without it show overlaps. Example: "#v1.000000000000000000000000000000000.bg=beach"

import { PANEL_ORDER } from "../kite/panels.js";
import { PALETTE, BACKGROUNDS } from "../kite/palette.js";
import { blankColors, isColorAllowed } from "./designReducer.js";

const VERSION = "v1";

export function encode(colors, background = "none", overlaps = true) {
  const chars = PANEL_ORDER.map((id) => {
    const index = PALETTE.findIndex((c) => c.name === colors[id]);
    return (index < 0 ? 0 : index).toString(36);
  }).join("");
  let hash = `#${VERSION}.${chars}`;
  if (background && background !== "none") hash += `.bg=${background}`;
  if (!overlaps) hash += ".ov=0";
  return hash;
}

/**
 * Decodes a hash. Never throws: anything it can't read falls back to the
 * default (white panels, no background).
 * @returns {{ colors: Object, background: string, overlaps: boolean,
 *   valid: boolean }}
 */
export function decode(hash) {
  const result = {
    colors: blankColors(),
    background: "none",
    overlaps: true,
    valid: false,
  };
  if (!hash) return result;
  const parts = hash.replace(/^#/, "").split(".");
  if (parts[0] !== VERSION || parts.length < 2) return result;

  const chars = parts[1];
  PANEL_ORDER.forEach((id, i) => {
    const index = parseInt(chars[i], 36);
    const color = PALETTE[index] && PALETTE[index].name;
    if (color && isColorAllowed(id, color)) result.colors[id] = color;
  });

  const bgPart = parts.find((p) => p.startsWith("bg="));
  if (bgPart) {
    const id = bgPart.slice(3);
    if (BACKGROUNDS.some((b) => b.id === id)) result.background = id;
  }
  if (parts.includes("ov=0")) result.overlaps = false;
  result.valid = true;
  return result;
}
