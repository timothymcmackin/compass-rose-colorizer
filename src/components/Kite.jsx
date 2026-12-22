import { PANELS, LEADING_EDGE, VIEWBOX } from "../kite/panels.js";
import { HEX_BY_NAME, DEFAULT_COLOR } from "../kite/palette.js";

const viewBox = `${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.width} ${VIEWBOX.height}`;

/**
 * Draws the kite. `colors` maps panel id to a palette color name.
 * `blockedPanels` is a set of panel ids that can't take the selected color;
 * they get a "not-allowed" cursor.
 */
export default function Kite({
  colors,
  hideOutlines = false,
  onPanelClick,
  blockedPanels = new Set(),
}) {
  return (
    <svg
      className="kite"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      role="img"
      aria-label="Compass Rose Rev kite"
    >
      <polygon
        points={LEADING_EDGE.points}
        transform={LEADING_EDGE.transform}
        fill="#000000"
      />
      {PANELS.map((panel) => (
        <path
          key={panel.id}
          data-panel={panel.id}
          d={panel.d}
          transform={panel.transform}
          fill={HEX_BY_NAME[colors[panel.id] || DEFAULT_COLOR]}
          stroke={hideOutlines ? "none" : "#000000"}
          className={blockedPanels.has(panel.id) ? "panel blocked" : "panel"}
          onClick={onPanelClick ? () => onPanelClick(panel.id) : undefined}
        >
          <title>{`${panel.id}: ${colors[panel.id] || DEFAULT_COLOR}`}</title>
        </path>
      ))}
    </svg>
  );
}
