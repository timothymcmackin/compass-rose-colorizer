# Compass Rose Rev Colorizer

A single-page web app for trying out color schemes on the Compass Rose Rev
kite by [Flying Smiles Kites](http://flyingsmileskites.com).

## What it does

1. Pick a color from the palette on the left.
2. Click a panel on the kite to paint it.
3. Save the design as a link, or download it as a PNG or SVG.

### Rules

- **Center panel:** the large, oddly shaped center panel can be only
  **white or black**. With any other color selected, the cursor shows
  "not allowed", and clicking shows a short message.
- **Strips:** the thin strips can be any palette color.
- **Mirror wings** (on by default): painting a strip on one wing also paints
  the matching strip on the other wing. Turn it off to paint wings separately.

### Backlit overlaps

Icarex is translucent. With the sky behind the kite, light passes through both
layers wherever two strips cross, and the crossing shows a mixed, darker
color. With **Backlit overlaps** on (the default), every crossing shows that
color, whichever strip is on top in the weave. Strips that don't cross
another strip keep their exact palette color.

The mixed color is the two colors multiplied channel by channel, the way light
passes through two color filters, then dimmed by `OVERLAP_DIMMING` (0.85) for
the light the second layer absorbs. For example, yellow crossing light blue
gives green, red crossing yellow gives a darker red, and white crossing white
gives a light gray. To make crossings lighter or darker, change
`OVERLAP_DIMMING` in `src/kite/blend.js`: 1 means no extra dimming, and lower
numbers mean darker crossings.

How the crossings are found: each horizontal strip is drawn as separate
pieces, with gaps where vertical strips pass over it. The convex hull of the
pieces (the smallest convex shape that encloses them) is the full, unbroken
strip. Each crossing is that full strip intersected with a vertical strip, drawn
with an SVG clip path. This is in `src/kite/geometry.js`.

### Toolbar

| Control | What it does |
|---|---|
| Undo / Redo | Steps through up to 50 changes. Shortcuts: Ctrl/Cmd+Z, and Shift+Ctrl/Cmd+Z or Ctrl+Y. |
| Reset | Paints everything white. You can undo a reset. |
| Mirror wings | Turns mirror painting on or off. |
| Outlines | Shows or hides the black panel outlines. This also affects downloads. |
| Backlit overlaps | Shows or hides the mixed color where strips cross. This also affects downloads. |
| Background | Shows the kite against a photo. The PNG download includes it. |
| Copy link | Copies a link that reopens this exact design. |
| Download PNG | A high-resolution image (about 3,900 × 1,300 px) with the chosen background, or transparent with no background. |
| Download SVG | The colored kite as a vector file, with no background. |

## Saving designs

There's no server and no account. The design is stored in the page address
(the part after `#`), and the address updates as you paint. To save a design,
bookmark the page or use **Copy link**. Opening the link restores the design.

### Link format

```
#v1.<33 characters>[.bg=<background id>][.ov=0]
```

- `v1` is the format version.
- Each of the 33 characters is one panel's color: its position in the palette
  (`src/kite/palette.js`), written in base 36 (`0` is White, `3` is Black,
  `i` is Gold). The panels are in the order of `PANEL_ORDER` in
  `src/kite/panels.js`.
- `bg=` is optional. It is a background id from `BACKGROUNDS` in
  `src/kite/palette.js`.
- `ov=0` is optional. It means backlit overlaps are off. Links without it
  open with overlaps on.

If a link is damaged, the unreadable parts fall back to white.

> **Don't reorder `PANEL_ORDER` or `PALETTE`.** Saved links depend on these
> orders. Add new panels or colors only at the end.

## Development

You need Node.js 20 or later.

```sh
npm install        # install dependencies
npm run dev        # start a dev server with live reload
npm test           # run the unit and component tests (Vitest)
npm run build      # build the static site into dist/
npm run preview    # serve dist/ locally to check the build
```

## Deployment

The site is published to GitHub Pages at
`https://<your-github-user>.github.io/compass-rose-colorizer/`.

The GitHub Actions workflow `.github/workflows/deploy.yml` deploys it. Each
push to `main` runs the tests, builds the site, and publishes `dist/`. If a
test fails, the site isn't deployed. To run the workflow by hand, open the
repo's **Actions** tab, choose **Deploy to GitHub Pages**, and click
**Run workflow**.

One-time setup: in the GitHub repo, open **Settings > Pages** and set
**Source** to **GitHub Actions**.

The site's path comes from the repository name. If you rename the
repository, change `base` in `vite.config.js` to match.

## Project layout

| Path | Contents |
|---|---|
| `src/kite/panels.js` | Shape data for every panel, the mirror pairs, the center-panel color limit, and `PANEL_ORDER`. |
| `src/kite/palette.js` | Palette colors and background images. |
| `src/kite/geometry.js` | Finds where strips cross, for backlit overlaps. |
| `src/kite/blend.js` | Mixed color of two crossing strips. |
| `src/state/designReducer.js` | Painting, mirroring, the center-panel rule, reset, and undo/redo. |
| `src/state/urlCodec.js` | Converts a design to a link and back. |
| `src/export/exportImage.js` | SVG and PNG downloads. They use the same `Kite` component as the screen. |
| `src/components/` | `Kite`, `Palette`, and `Toolbar` React components. |
| `src/App.jsx` | Connects everything and keeps the URL in sync. |
| `public/` | Background photos and the logo. |
| `.github/workflows/deploy.yml` | Tests, builds, and deploys to GitHub Pages. |

### Changing the palette

Edit `PALETTE` in `src/kite/palette.js`. Add colors at the end only.

### Changing the kite shape

The panel shapes come from the SVG in the original KitePaint project
(`static.kitepaint`, branch `compass-rose-rev`). Each panel has:

- `id`: `L-` (left wing) or `R-` (right wing) plus the strip name, or `center`.
- `mirror`: the id of the matching panel on the other wing.
- `transform`: the right wing is a mirrored copy of the left.
- `allowed`: an optional list of color names that the panel accepts.

If you add panels, append their ids to the end of `PANEL_ORDER`, and update
the "33" in the tests. The backlit overlaps assume each horizontal strip is a
straight band, and that every gap between its pieces is covered by a vertical
strip. `src/__tests__/geometry.test.js` checks both.
