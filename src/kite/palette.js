// The fabric colors offered for the Compass Rose Rev. The order matters: the
// shareable-link format stores each panel's index into this list, so add new
// colors only at the end, and never reorder or remove existing ones.
export const PALETTE = [
  { name: "White", hex: "#ffffff" },
  { name: "Light Gray", hex: "#cdcdcd" },
  { name: "Dark Gray", hex: "#818181" },
  { name: "Black", hex: "#000000" },
  { name: "Yellow", hex: "#FFFF00" },
  { name: "Lime", hex: "#C9FF00" },
  { name: "Mint", hex: "#65CF8B" },
  { name: "Green", hex: "#00933D" },
  { name: "Dark Blue", hex: "#1F3593" },
  { name: "Mid Blue", hex: "#0072C0" },
  { name: "Light Blue", hex: "#00AFF1" },
  { name: "Teal", hex: "#00AFB2" },
  { name: "Plum", hex: "#590368" },
  { name: "Purple", hex: "#AC2293" },
  { name: "Lavender", hex: "#A266DF" },
  { name: "Rubine Red", hex: "#FF0268" },
  { name: "Red", hex: "#FF0000" },
  { name: "Orange", hex: "#FF9A00" },
  { name: "Gold", hex: "#FFD000" },
];

export const DEFAULT_COLOR = "White";

export const HEX_BY_NAME = Object.fromEntries(
  PALETTE.map((c) => [c.name, c.hex]),
);

export const BACKGROUNDS = [
  { id: "none", label: "None (checkerboard)", file: null },
  { id: "beach", label: "Beach", file: "backgrounds/beach.jpg" },
  { id: "blue-sky", label: "Blue sky", file: "backgrounds/blue-sky.jpg" },
  { id: "dark-sky", label: "Dark sky", file: "backgrounds/dark-sky.jpg" },
  { id: "orange-sky", label: "Orange sky", file: "backgrounds/orange-sky.jpg" },
  { id: "grass", label: "Grass", file: "backgrounds/grass.jpg" },
  { id: "water", label: "Water", file: "backgrounds/water.jpg" },
];

/** Full URL of a background image, respecting Vite's base path. */
export function backgroundUrl(id) {
  const bg = BACKGROUNDS.find((b) => b.id === id);
  return bg && bg.file ? `${import.meta.env.BASE_URL}${bg.file}` : null;
}
