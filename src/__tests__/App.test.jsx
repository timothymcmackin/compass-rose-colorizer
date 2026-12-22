import { render, screen, fireEvent } from "@testing-library/react";
import App from "../App.jsx";
import { buildSvgString } from "../export/exportImage.js";
import { blankColors } from "../state/designReducer.js";
import { encode } from "../state/urlCodec.js";
import { overlapHex } from "../kite/blend.js";

const panel = (container, id) =>
  container.querySelector(`[data-panel="${id}"]`);

beforeEach(() => window.history.replaceState(null, "", "#"));

describe("App", () => {
  it("paints a panel and its mirror with the selected color", () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole("radio", { name: "Red" }));
    fireEvent.click(panel(container, "L-vert2"));
    expect(panel(container, "L-vert2")).toHaveAttribute("fill", "#FF0000");
    expect(panel(container, "R-vert2")).toHaveAttribute("fill", "#FF0000");
    expect(window.location.hash).toMatch(/^#v1\./);
  });

  it("paints only one wing when mirror is off", () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByLabelText("Mirror wings"));
    fireEvent.click(screen.getByRole("radio", { name: "Gold" }));
    fireEvent.click(panel(container, "L-vert2"));
    expect(panel(container, "R-vert2")).toHaveAttribute("fill", "#ffffff");
  });

  it("refuses non-white/black on the center panel and shows a notice", () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole("radio", { name: "Red" }));
    fireEvent.click(panel(container, "center"));
    expect(panel(container, "center")).toHaveAttribute("fill", "#ffffff");
    expect(screen.getByRole("status")).toHaveTextContent(
      "only white or black",
    );
    fireEvent.click(screen.getByRole("radio", { name: "Black" }));
    fireEvent.click(panel(container, "center"));
    expect(panel(container, "center")).toHaveAttribute("fill", "#000000");
  });

  it("undoes and redoes with the toolbar", () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole("radio", { name: "Lime" }));
    fireEvent.click(panel(container, "L-horiz1"));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(panel(container, "L-horiz1")).toHaveAttribute("fill", "#ffffff");
    fireEvent.click(screen.getByRole("button", { name: "Redo" }));
    expect(panel(container, "L-horiz1")).toHaveAttribute("fill", "#C9FF00");
  });

  it("opens the design stored in the URL", () => {
    const colors = { ...blankColors(), "R-horiz4": "Mint" };
    window.history.replaceState(null, "", encode(colors, "grass"));
    const { container } = render(<App />);
    expect(panel(container, "R-horiz4")).toHaveAttribute("fill", "#65CF8B");
    expect(screen.getByLabelText("Background")).toHaveValue("grass");
  });
});

describe("backlit overlaps", () => {
  it("fills crossings with the mixed color", () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByLabelText("Mirror wings"));
    fireEvent.click(screen.getByRole("radio", { name: "Red" }));
    fireEvent.click(panel(container, "L-vert3"));
    fireEvent.click(screen.getByRole("radio", { name: "Yellow" }));
    fireEvent.click(panel(container, "L-horiz3"));
    const crossing = container.querySelector(
      '[data-overlap="L-horiz3|L-vert3"]',
    );
    expect(crossing).toHaveAttribute("fill", overlapHex("#FF0000", "#FFFF00"));
    expect(crossing).toHaveAttribute("clip-path");
    // The other wing is unchanged: white crossing white.
    expect(
      container.querySelector('[data-overlap="R-horiz3|R-vert3"]'),
    ).toHaveAttribute("fill", overlapHex("#ffffff", "#ffffff"));
  });

  it("doesn't take clicks, so the strip on top gets them", () => {
    const { container } = render(<App />);
    expect(container.querySelector(".overlaps")).toHaveAttribute(
      "pointer-events",
      "none",
    );
  });

  it("can be turned off, and the link records it", () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll("[data-overlap]")).toHaveLength(128);
    fireEvent.click(screen.getByLabelText("Backlit overlaps"));
    expect(container.querySelectorAll("[data-overlap]")).toHaveLength(0);
    expect(window.location.hash).toMatch(/\.ov=0$/);
  });

  it("opens with overlaps off from a link", () => {
    window.history.replaceState(null, "", encode(blankColors(), "none", false));
    render(<App />);
    expect(screen.getByLabelText("Backlit overlaps")).not.toBeChecked();
  });
});

describe("buildSvgString", () => {
  const parse = (svg) => new DOMParser().parseFromString(svg, "image/svg+xml");

  it("produces a standalone SVG with all panels and overlaps", () => {
    const doc = parse(buildSvgString({ ...blankColors(), center: "Black" }));
    expect(doc.querySelector("parsererror")).toBeNull();
    const svg = doc.documentElement;
    expect(svg.getAttribute("width")).toBe("1770");
    expect(doc.querySelectorAll("[data-panel]")).toHaveLength(33);
    expect(doc.querySelectorAll("[data-overlap]")).toHaveLength(128);
    expect(
      doc.querySelector('[data-panel="center"]').getAttribute("fill"),
    ).toBe("#000000");
    expect(doc.querySelectorAll("title")).toHaveLength(0);
  });

  it("leaves out overlaps and outlines when asked", () => {
    const doc = parse(
      buildSvgString(blankColors(), { showOverlaps: false, hideOutlines: true }),
    );
    expect(doc.querySelectorAll("[data-overlap]")).toHaveLength(0);
    expect(doc.querySelectorAll('[stroke="#000000"]')).toHaveLength(0);
  });
});
