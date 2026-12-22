import { PALETTE } from "../kite/palette.js";

export default function Palette({ selected, onSelect }) {
  return (
    <div className="palette" role="radiogroup" aria-label="Colors">
      {PALETTE.map((c) => (
        <button
          key={c.name}
          type="button"
          role="radio"
          aria-checked={c.name === selected}
          className={c.name === selected ? "swatch selected" : "swatch"}
          onClick={() => onSelect(c.name)}
        >
          <span className="chip" style={{ background: c.hex }} />
          <span className="swatch-label">{c.name}</span>
        </button>
      ))}
    </div>
  );
}
