import { useId } from "react";
import { LEADING_EDGE, VIEWBOX } from "../kite/panels.js";
import { HEX_BY_NAME, DEFAULT_COLOR } from "../kite/palette.js";
import { WINGS, CENTER, FULL_STRIP_D } from "../kite/geometry.js";
import { overlapHex } from "../kite/blend.js";

const viewBox = `${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.width} ${VIEWBOX.height}`;
const OUTLINE = "#000000";

/**
 * Draws the kite in layers:
 *  1. panel fills (the only layer that takes clicks)
 *  2. backlit overlaps: the mixed color where strips cross (optional)
 *  3. vertical-strip outlines, hidden where a horizontal piece lies on top
 *  4. horizontal-strip and center-panel outlines
 *
 * `colors` maps panel id to a palette color name. `blockedPanels` is a set of
 * panel ids that can't take the selected color. With `standalone`, it draws a
 * self-contained SVG for download: no click handlers, tooltips, or classes.
 */
export default function Kite({
  colors,
  hideOutlines = false,
  showOverlaps = true,
  onPanelClick,
  blockedPanels = new Set(),
  standalone = false,
}) {
  // Unique prefix for clip-path and mask ids, so two kites can't clash.
  const uid = "k" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const hex = (id) => HEX_BY_NAME[colors[id] || DEFAULT_COLOR];
  const clipId = (horizId) => `${uid}-full-${horizId}`;
  const maskId = (side) => `${uid}-under-${side}`;

  const fill = (panel) => (
    <path
      key={panel.id}
      data-panel={panel.id}
      d={panel.d}
      fill={hex(panel.id)}
      stroke="none"
      className={
        standalone
          ? undefined
          : blockedPanels.has(panel.id)
            ? "panel blocked"
            : "panel"
      }
      onClick={
        onPanelClick && !standalone ? () => onPanelClick(panel.id) : undefined
      }
    >
      {!standalone && (
        <title>{`${panel.id}: ${colors[panel.id] || DEFAULT_COLOR}`}</title>
      )}
    </path>
  );

  const outline = (panel, extra) => (
    <path
      key={panel.id}
      d={panel.d}
      fill="none"
      stroke={OUTLINE}
      pointerEvents="none"
      {...extra}
    />
  );

  return (
    <svg
      className={standalone ? undefined : "kite"}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={standalone ? VIEWBOX.width : undefined}
      height={standalone ? VIEWBOX.height : undefined}
      role="img"
      aria-label="Compass Rose Rev kite"
    >
      <defs>
        {WINGS.flatMap((wing) =>
          wing.horizontals.map((h) => (
            <clipPath key={h.id} id={clipId(h.id)}>
              <path d={FULL_STRIP_D[h.id]} />
            </clipPath>
          )),
        )}
        {WINGS.map((wing) => (
          <mask
            key={wing.side}
            id={maskId(wing.side)}
            maskUnits="userSpaceOnUse"
            x="-4000"
            y="-4000"
            width="8000"
            height="8000"
          >
            <rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff" />
            {wing.horizontals.map((h) => (
              <path key={h.id} d={h.d} fill="#000" />
            ))}
          </mask>
        ))}
      </defs>

      <polygon
        points={LEADING_EDGE.points}
        transform={LEADING_EDGE.transform}
        fill="#000000"
      />

      {/* 1. Fills */}
      {fill(CENTER)}
      {WINGS.map((wing) => (
        <g key={wing.side} transform={wing.transform}>
          {wing.verticals.map(fill)}
          {wing.horizontals.map(fill)}
        </g>
      ))}

      {/* 2. Backlit overlaps */}
      {showOverlaps &&
        WINGS.map((wing) => (
          <g
            key={wing.side}
            transform={wing.transform}
            className="overlaps"
            pointerEvents="none"
          >
            {wing.horizontals.flatMap((h) =>
              wing.verticals.map((v) => (
                <path
                  key={`${h.id}|${v.id}`}
                  data-overlap={`${h.id}|${v.id}`}
                  d={v.d}
                  clipPath={`url(#${clipId(h.id)})`}
                  fill={overlapHex(hex(v.id), hex(h.id))}
                />
              )),
            )}
          </g>
        ))}

      {/* 3 and 4. Outlines */}
      {!hideOutlines && (
        <>
          {WINGS.map((wing) => (
            <g key={wing.side} transform={wing.transform}>
              <g mask={`url(#${maskId(wing.side)})`}>
                {wing.verticals.map((v) => outline(v))}
              </g>
              {wing.horizontals.map((h) => outline(h))}
            </g>
          ))}
          {outline(CENTER)}
        </>
      )}
    </svg>
  );
}
