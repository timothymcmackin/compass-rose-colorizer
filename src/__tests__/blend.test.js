import { overlapHex, OVERLAP_DIMMING } from "../kite/blend.js";

const channels = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

describe("overlapHex", () => {
  it("dims a color crossed with white", () => {
    const [r, g, b] = channels(overlapHex("#ffffff", "#0072C0"));
    expect(r).toBe(0);
    expect(g).toBe(Math.round((0x72 / 255) * OVERLAP_DIMMING * 255));
    expect(b).toBe(Math.round((0xc0 / 255) * OVERLAP_DIMMING * 255));
  });

  it("white crossing white is a light gray", () => {
    const [r, g, b] = channels(overlapHex("#ffffff", "#ffffff"));
    expect(r).toBe(g);
    expect(g).toBe(b);
    expect(r).toBeLessThan(255);
    expect(r).toBeGreaterThan(200);
  });

  it("black crossing anything is black", () => {
    expect(overlapHex("#000000", "#FFFF00")).toBe("#000000");
  });

  it("yellow crossing light blue is green", () => {
    const [r, g, b] = channels(overlapHex("#FFFF00", "#00AFF1"));
    expect(g).toBeGreaterThan(r);
    expect(g).toBeGreaterThan(b);
  });

  it("is the same in either order", () => {
    expect(overlapHex("#FF0000", "#FFD000")).toBe(
      overlapHex("#FFD000", "#FF0000"),
    );
  });
});
