import { PANELS_BY_ID, PANEL_ORDER } from "../kite/panels.js";
import { DEFAULT_COLOR } from "../kite/palette.js";

export const MAX_HISTORY = 50;

/** A design where every panel is the default color (white). */
export function blankColors() {
  return Object.fromEntries(PANEL_ORDER.map((id) => [id, DEFAULT_COLOR]));
}

/** True if `color` may be applied to the panel `panelId`. */
export function isColorAllowed(panelId, color) {
  const panel = PANELS_BY_ID[panelId];
  return !!panel && (!panel.allowed || panel.allowed.includes(color));
}

export function initialState(colors = blankColors()) {
  return { colors, past: [], future: [] };
}

/** Record a new set of colors, pushing the current one onto the undo stack. */
function commit(state, colors) {
  const past = [state.colors, ...state.past].slice(0, MAX_HISTORY);
  return { colors, past, future: [] };
}

/**
 * Actions:
 *  { type: "paint", panelId, color, mirror }
 *  { type: "reset" }
 *  { type: "undo" }
 *  { type: "redo" }
 *  { type: "load", colors }
 */
export function designReducer(state, action) {
  switch (action.type) {
    case "paint": {
      const { panelId, color, mirror } = action;
      if (!isColorAllowed(panelId, color)) return state;
      const targets = [panelId];
      const mirrorId = PANELS_BY_ID[panelId].mirror;
      if (mirror && mirrorId) targets.push(mirrorId);
      if (targets.every((id) => state.colors[id] === color)) return state;
      const colors = { ...state.colors };
      targets.forEach((id) => (colors[id] = color));
      return commit(state, colors);
    }
    case "reset": {
      const colors = blankColors();
      if (PANEL_ORDER.every((id) => state.colors[id] === colors[id])) {
        return state;
      }
      return commit(state, colors);
    }
    case "undo": {
      if (!state.past.length) return state;
      const [previous, ...past] = state.past;
      return { colors: previous, past, future: [state.colors, ...state.future] };
    }
    case "redo": {
      if (!state.future.length) return state;
      const [next, ...future] = state.future;
      return { colors: next, past: [state.colors, ...state.past], future };
    }
    case "load":
      return initialState(action.colors);
    default:
      return state;
  }
}
