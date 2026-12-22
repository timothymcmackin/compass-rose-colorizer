import {
  parseSubpaths,
  convexHull,
  fullStripPolygon,
  pointInPolygon,
  WINGS,
} from "../kite/geometry.js";

describe("parseSubpaths", () => {
  it("reads relative moves, lines, curves and closes", () => {
    const pieces = parseSubpaths("m 10,10 5,0 0,5 z m 20,0 c 1,1 2,2 3,3 z");
    expect(pieces).toEqual([
      [
        [10, 10],
        [15, 10],
        [15, 15],
      ],
      [
        [30, 10],
        [33, 13],
      ],
    ]);
  });
});

describe("convexHull", () => {
  it("drops inside points", () => {
    const hull = convexHull([
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
      [5, 5],
    ]);
    expect(hull).toHaveLength(4);
    expect(hull).not.toContainEqual([5, 5]);
  });
});

// Distance from point p to the line through a and b.
const lineDist = ([x, y], [ax, ay], [bx, by]) =>
  Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) /
  Math.hypot(bx - ax, by - ay);

// The leading edge runs along the top of the kite; shapes there are cut by a
// curve that the parser approximates with a straight chord.
const LEADING_EDGE_Y = 50;

describe("full horizontal strips", () => {
  for (const wing of WINGS) {
    for (const h of wing.horizontals) {
      const pieces = parseSubpaths(h.d);
      const hull = fullStripPolygon(h);

      it(`${h.id}: is one straight band`, () => {
        // The second piece is a plain four-cornered piece on every strip:
        // corners 0-1 are one long edge, 3-2 the other.
        const [a, b, c, d] = pieces[1];
        hull
          .filter((p) => p[1] > LEADING_EDGE_Y)
          .forEach((p) => {
            expect(Math.min(lineDist(p, a, b), lineDist(p, d, c))).toBeLessThan(
              0.5,
            );
          });
      });

      it(`${h.id}: every gap between pieces is covered by a vertical strip`, () => {
        const verticals = wing.verticals.map((v) => parseSubpaths(v.d)[0]);
        const xs = hull.map((p) => p[0]);
        const ys = hull.map((p) => p[1]);
        let gapSamples = 0;
        for (let x = Math.min(...xs); x <= Math.max(...xs); x += 1.5) {
          for (let y = Math.max(Math.min(...ys), LEADING_EDGE_Y); y <= Math.max(...ys); y += 1.5) {
            const p = [x, y];
            if (!pointInPolygon(p, hull)) continue;
            // Skip points within 1 unit of any edge, to avoid rounding noise.
            const near = (poly) =>
              poly.some((q, i) => {
                const r = poly[(i + 1) % poly.length];
                const t = Math.max(0, Math.min(1,
                  ((x - q[0]) * (r[0] - q[0]) + (y - q[1]) * (r[1] - q[1])) /
                  ((r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2 || 1)));
                return Math.hypot(x - (q[0] + t * (r[0] - q[0])), y - (q[1] + t * (r[1] - q[1]))) < 1;
              });
            if ([hull, ...pieces, ...verticals].some(near)) continue;
            if (pieces.some((piece) => pointInPolygon(p, piece))) continue;
            gapSamples++;
            expect(verticals.some((v) => pointInPolygon(p, v))).toBe(true);
          }
        }
        if (pieces.length > 1) expect(gapSamples).toBeGreaterThan(0);
      });
    }
  }
});
