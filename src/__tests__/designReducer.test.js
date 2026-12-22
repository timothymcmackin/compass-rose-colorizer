import {
  designReducer,
  initialState,
  blankColors,
  MAX_HISTORY,
} from "../state/designReducer.js";
import { PANELS, PANEL_ORDER } from "../kite/panels.js";

const paint = (state, panelId, color, mirror = false) =>
  designReducer(state, { type: "paint", panelId, color, mirror });

describe("panel data", () => {
  it("has 33 panels, all listed in PANEL_ORDER, with valid mirrors", () => {
    expect(PANELS).toHaveLength(33);
    expect(new Set(PANEL_ORDER).size).toBe(33);
    const ids = new Set(PANELS.map((p) => p.id));
    PANEL_ORDER.forEach((id) => expect(ids.has(id)).toBe(true));
    PANELS.filter((p) => p.mirror).forEach((p) =>
      expect(PANELS.find((q) => q.id === p.mirror).mirror).toBe(p.id),
    );
  });
});

describe("designReducer", () => {
  it("starts with every panel white", () => {
    const s = initialState();
    expect(Object.values(s.colors).every((c) => c === "White")).toBe(true);
  });

  it("paints one strip when mirror is off", () => {
    const s = paint(initialState(), "L-vert3", "Red");
    expect(s.colors["L-vert3"]).toBe("Red");
    expect(s.colors["R-vert3"]).toBe("White");
    expect(s.past).toHaveLength(1);
  });

  it("paints both wings in one undo step when mirror is on", () => {
    let s = paint(initialState(), "R-horiz2", "Teal", true);
    expect(s.colors["R-horiz2"]).toBe("Teal");
    expect(s.colors["L-horiz2"]).toBe("Teal");
    s = designReducer(s, { type: "undo" });
    expect(s.colors["R-horiz2"]).toBe("White");
    expect(s.colors["L-horiz2"]).toBe("White");
    s = designReducer(s, { type: "redo" });
    expect(s.colors["L-horiz2"]).toBe("Teal");
  });

  it("allows only white or black on the center panel", () => {
    const start = initialState();
    expect(paint(start, "center", "Red")).toBe(start);
    const s = paint(start, "center", "Black");
    expect(s.colors.center).toBe("Black");
  });

  it("doesn't add history when the color doesn't change", () => {
    const start = initialState();
    expect(paint(start, "L-vert1", "White")).toBe(start);
  });

  it("resets to white and can undo the reset", () => {
    let s = paint(initialState(), "L-vert1", "Gold");
    s = designReducer(s, { type: "reset" });
    expect(s.colors).toEqual(blankColors());
    s = designReducer(s, { type: "undo" });
    expect(s.colors["L-vert1"]).toBe("Gold");
  });

  it("clears redo after a new change", () => {
    let s = paint(initialState(), "L-vert1", "Gold");
    s = designReducer(s, { type: "undo" });
    s = paint(s, "L-vert2", "Lime");
    expect(s.future).toHaveLength(0);
  });

  it("caps undo history", () => {
    let s = initialState();
    for (let i = 0; i < MAX_HISTORY + 10; i++) {
      s = paint(s, "L-vert1", i % 2 ? "Red" : "Gold");
    }
    expect(s.past).toHaveLength(MAX_HISTORY);
  });

  it("load replaces colors and clears history", () => {
    let s = paint(initialState(), "L-vert1", "Gold");
    const colors = { ...blankColors(), center: "Black" };
    s = designReducer(s, { type: "load", colors });
    expect(s.colors).toEqual(colors);
    expect(s.past).toHaveLength(0);
  });
});
