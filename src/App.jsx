import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import Kite from "./components/Kite.jsx";
import Palette from "./components/Palette.jsx";
import Toolbar from "./components/Toolbar.jsx";
import { PANELS } from "./kite/panels.js";
import { DEFAULT_COLOR, backgroundUrl } from "./kite/palette.js";
import {
  designReducer,
  initialState,
  isColorAllowed,
} from "./state/designReducer.js";
import { encode, decode } from "./state/urlCodec.js";
import { downloadPng, downloadSvg } from "./export/exportImage.js";

export default function App() {
  const initial = useMemo(() => decode(window.location.hash), []);
  const [design, dispatch] = useReducer(
    designReducer,
    initial.colors,
    initialState,
  );
  const [background, setBackground] = useState(initial.background);
  const [selectedColor, setSelectedColor] = useState(DEFAULT_COLOR);
  const [mirror, setMirror] = useState(true);
  const [hideOutlines, setHideOutlines] = useState(false);
  const [showOverlaps, setShowOverlaps] = useState(initial.overlaps);
  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(null);

  const showNotice = (text) => {
    setNotice(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 3000);
  };
  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  // Keep the address bar in sync with the design, so the URL is the save.
  const hash = encode(design.colors, background, showOverlaps);
  useEffect(() => {
    if (window.location.hash !== hash) {
      window.history.replaceState(null, "", hash);
    }
  }, [hash]);

  // Load a design when someone pastes a different link into this tab.
  useEffect(() => {
    const onHashChange = () => {
      const decoded = decode(window.location.hash);
      dispatch({ type: "load", colors: decoded.colors });
      setBackground(decoded.background);
      setShowOverlaps(decoded.overlaps);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Keyboard shortcuts for undo and redo.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: "undo" });
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        dispatch({ type: "redo" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const blockedPanels = useMemo(
    () =>
      new Set(
        PANELS.filter((p) => !isColorAllowed(p.id, selectedColor)).map(
          (p) => p.id,
        ),
      ),
    [selectedColor],
  );

  const handlePanelClick = (panelId) => {
    if (!isColorAllowed(panelId, selectedColor)) {
      showNotice("The center panel can be only white or black.");
      return;
    }
    dispatch({ type: "paint", panelId, color: selectedColor, mirror });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showNotice("Link copied. Open it later to return to this design.");
    } catch {
      showNotice("Couldn't copy. Copy the address from the address bar.");
    }
  };

  const handleDownloadPng = async () => {
    try {
      await downloadPng(design.colors, {
        hideOutlines,
        showOverlaps,
        backgroundSrc: backgroundUrl(background),
      });
    } catch (err) {
      showNotice(`Couldn't create the PNG: ${err.message}`);
    }
  };

  const bgUrl = backgroundUrl(background);

  return (
    <div className="app">
      <header className="header">
        <a href="http://flyingsmileskites.com" target="_blank" rel="noreferrer">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="Flying Smiles Kites logo"
            className="logo"
          />
        </a>
        <div>
          <h1>Compass Rose Rev Colorizer</h1>
          <p className="byline">
            Kite by{" "}
            <a
              href="http://flyingsmileskites.com"
              target="_blank"
              rel="noreferrer"
            >
              Flying Smiles Kites
            </a>
          </p>
        </div>
      </header>

      <Toolbar
        canUndo={design.past.length > 0}
        canRedo={design.future.length > 0}
        onUndo={() => dispatch({ type: "undo" })}
        onRedo={() => dispatch({ type: "redo" })}
        onReset={() => dispatch({ type: "reset" })}
        mirror={mirror}
        onToggleMirror={() => setMirror((m) => !m)}
        background={background}
        onBackgroundChange={setBackground}
        hideOutlines={hideOutlines}
        onToggleOutlines={() => setHideOutlines((h) => !h)}
        showOverlaps={showOverlaps}
        onToggleOverlaps={() => setShowOverlaps((o) => !o)}
        onCopyLink={handleCopyLink}
        onDownloadPng={handleDownloadPng}
        onDownloadSvg={() =>
          downloadSvg(design.colors, { hideOutlines, showOverlaps })
        }
      />

      <main className="workspace">
        <Palette selected={selectedColor} onSelect={setSelectedColor} />
        <div
          className={bgUrl ? "canvas" : "canvas checkerboard"}
          style={bgUrl ? { backgroundImage: `url(${bgUrl})` } : undefined}
        >
          <Kite
            colors={design.colors}
            hideOutlines={hideOutlines}
            showOverlaps={showOverlaps}
            onPanelClick={handlePanelClick}
            blockedPanels={blockedPanels}
          />
        </div>
      </main>

      <div className="notice" role="status" aria-live="polite">
        {notice}
      </div>
    </div>
  );
}
