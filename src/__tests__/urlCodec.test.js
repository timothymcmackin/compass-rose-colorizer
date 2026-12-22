import { encode, decode } from "../state/urlCodec.js";
import { blankColors } from "../state/designReducer.js";
import { PANEL_ORDER } from "../kite/panels.js";

describe("urlCodec", () => {
  it("round-trips colors and background", () => {
    const colors = {
      ...blankColors(),
      center: "Black",
      "L-vert1": "Gold",
      "R-horiz8": "Plum",
    };
    const hash = encode(colors, "beach");
    expect(hash).toMatch(/^#v1\.[0-9a-z]{33}\.bg=beach$/);
    const decoded = decode(hash);
    expect(decoded.valid).toBe(true);
    expect(decoded.colors).toEqual(colors);
    expect(decoded.background).toBe("beach");
  });

  it("omits the background when none is chosen", () => {
    expect(encode(blankColors())).toBe(`#v1.${"0".repeat(33)}`);
  });

  it("falls back to white for an empty or malformed hash", () => {
    for (const hash of ["", "#", "#garbage", "#v2.123", "#v1."]) {
      const d = decode(hash);
      expect(d.colors).toEqual(blankColors());
      expect(d.background).toBe("none");
    }
  });

  it("uses white for unknown characters and a short string", () => {
    // center = White, strip 1 = Yellow ("4"), strip 2 = unknown ("z"),
    // and the rest are missing.
    const d = decode("#v1.04z");
    expect(d.colors[PANEL_ORDER[1]]).toBe("Yellow");
    expect(d.colors[PANEL_ORDER[2]]).toBe("White");
    expect(d.colors[PANEL_ORDER[3]]).toBe("White");
  });

  it("forces a disallowed center color to white", () => {
    const i = PANEL_ORDER.indexOf("center");
    const chars = "0".repeat(33).split("");
    chars[i] = "g"; // Red
    expect(decode(`#v1.${chars.join("")}`).colors.center).toBe("White");
  });

  it("records overlaps only when they are off", () => {
    const off = encode(blankColors(), "none", false);
    expect(off).toBe(`#v1.${"0".repeat(33)}.ov=0`);
    expect(decode(off).overlaps).toBe(false);
    expect(decode(encode(blankColors(), "beach", false)).background).toBe(
      "beach",
    );
    expect(decode(`#v1.${"0".repeat(33)}`).overlaps).toBe(true);
    expect(decode("").overlaps).toBe(true);
  });

  it("ignores an unknown background", () => {
    expect(decode(`#v1.${"0".repeat(33)}.bg=moon`).background).toBe("none");
  });
});
