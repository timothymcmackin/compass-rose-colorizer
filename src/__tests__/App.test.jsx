import { render, screen, fireEvent } from "@testing-library/react";
import App from "../App.jsx";
import { buildSvgString } from "../export/exportImage.js";
import { blankColors } from "../state/designReducer.js";
import { encode } from "../state/urlCodec.js";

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

describe("buildSvgString", () => {
  it("produces a standalone SVG with all panels", () => {
    const svg = buildSvgString({ ...blankColors(), center: "Black" });
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    expect(doc.querySelectorAll("path")).toHaveLength(33);
    expect(doc.getElementById("center").getAttribute("fill")).toBe("#000000");
  });
});
