import { BACKGROUNDS } from "../kite/palette.js";

export default function Toolbar({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  mirror,
  onToggleMirror,
  background,
  onBackgroundChange,
  hideOutlines,
  onToggleOutlines,
  showOverlaps,
  onToggleOverlaps,
  onCopyLink,
  onDownloadPng,
  onDownloadSvg,
}) {
  return (
    <div className="toolbar" role="toolbar">
      <button type="button" onClick={onUndo} disabled={!canUndo}>
        Undo
      </button>
      <button type="button" onClick={onRedo} disabled={!canRedo}>
        Redo
      </button>
      <button type="button" onClick={onReset}>
        Reset
      </button>
      <label className="toggle">
        <input type="checkbox" checked={mirror} onChange={onToggleMirror} />
        Mirror wings
      </label>
      <label className="toggle">
        <input
          type="checkbox"
          checked={!hideOutlines}
          onChange={onToggleOutlines}
        />
        Outlines
      </label>
      <label className="toggle">
        <input
          type="checkbox"
          checked={showOverlaps}
          onChange={onToggleOverlaps}
        />
        Backlit overlaps
      </label>
      <label className="select">
        Background
        <select
          value={background}
          onChange={(e) => onBackgroundChange(e.target.value)}
        >
          {BACKGROUNDS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </label>
      <span className="spacer" />
      <button type="button" onClick={onCopyLink}>
        Copy link
      </button>
      <button type="button" onClick={onDownloadPng}>
        Download PNG
      </button>
      <button type="button" onClick={onDownloadSvg}>
        Download SVG
      </button>
    </div>
  );
}
