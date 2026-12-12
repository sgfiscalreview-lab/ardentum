// The home page's picture: an efficient frontier drawn in text characters. A cloud of
// random portfolios, the frontier along their upper edge (the lower branch fainter), the
// line from the risk-free rate, and "@" where that line touches the frontier: the
// maximum-Sharpe portfolio. Each character carries a delay so the page can draw it in.

const ASPECT = 2.1; // a line of text is about 2.1 character widths tall
const S0 = 0.15; // risk at the minimum-variance point
const M0 = 0.3; // return at the minimum-variance point
const K = 0.75; // how fast risk grows away from it
const RF = 0.1; // the risk-free rate
const front = (m) => Math.sqrt(S0 ** 2 + K * (m - M0) ** 2);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The character for a line through a cell: by slope, and by height in the cell when flat. */
function glyph(dc, dr, offset) {
  let angle = (Math.atan2(-dr * ASPECT, dc) * 180) / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;
  const a = Math.abs(angle);
  if (a >= 68) return '|';
  if (a >= 36) return angle > 0 ? '/' : '\\';
  if (offset < -0.2) return "'";
  if (offset > 0.2) return '_';
  return '-';
}

/** The cells a curve passes through, each with its direction and its place (0 to 1) along it. */
function rasterise(point, t0, t1, n = 6000) {
  const cells = new Map();
  const pts = Array.from({ length: n + 1 }, (_, i) => point(t0 + ((t1 - t0) * i) / n));
  for (let i = 0; i < n; i++) {
    const [c0, r0] = pts[i];
    const [c1, r1] = pts[i + 1];
    const along = i / n;
    const add = (c, r, offset) => {
      const key = `${c},${r}`;
      if (!cells.has(key)) cells.set(key, { c, r, dc: c1 - c0, dr: r1 - r0, offset, along });
    };
    for (let c = Math.ceil(Math.min(c0, c1)); c <= Math.floor(Math.max(c0, c1)); c++) {
      if (c1 === c0) continue;
      const r = r0 + ((c - c0) / (c1 - c0)) * (r1 - r0);
      add(c, Math.round(r), r - Math.round(r));
    }
    for (let r = Math.ceil(Math.min(r0, r1)); r <= Math.floor(Math.max(r0, r1)); r++) {
      if (r1 === r0) continue;
      add(Math.round(c0 + ((r - r0) / (r1 - r0)) * (c1 - c0)), r, 0);
    }
  }
  return [...cells.values()];
}

/** The picture as rows of cells: { ch, cls, delay } with delay in milliseconds. */
export function drawFrontier({ width = 74, height = 16, seed = 11 } = {}) {
  const rows = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ({ ch: ' ', cls: null, delay: 0 })),
  );
  const x0 = 3;
  const y0 = height - 3;
  const xmax = width - 3;
  const ytop = 1;
  const xy = (s, m) => [x0 + s * (xmax - x0), y0 - m * (y0 - ytop)];
  const put = (c, r, ch, cls, delay) => {
    if (r >= 0 && r < height && c >= 0 && c < width) rows[r][c] = { ch, cls, delay: Math.round(delay) };
  };
  const random = mulberry32(seed);

  // Axes and their labels.
  for (let r = ytop; r <= y0; r++) put(x0 - 1, r, '|', 'ax', 0);
  put(x0 - 1, 0, '^', 'ax', 0);
  for (let c = x0 - 1; c <= xmax; c++) put(c, y0 + 1, '-', 'ax', 0);
  put(x0 - 1, y0 + 1, '+', 'ax', 0);
  put(xmax + 1, y0 + 1, '>', 'ax', 0);
  [...'return'].forEach((ch, i) => put(x0 + 1 + i, 0, ch, 'lb', 0));
  [...'risk'].forEach((ch, i) => put(xmax - 3 + i, y0 + 2, ch, 'lb', 0));

  // Random portfolios, all on or to the right of the frontier.
  for (let i = 0; i < 300; i++) {
    const m = 0.02 + random() * 0.96;
    const s = front(m) - Math.log(1 - random()) * 0.1 + 0.03;
    const dot = '....··:'[Math.floor(random() * 7)];
    const delay = 150 + random() * 950;
    if (s > 0.98) continue;
    const [c, r] = xy(s, m);
    put(Math.round(c), Math.round(r), dot, 'pt', delay);
  }

  // The maximum-Sharpe portfolio, found by search along the upper branch.
  let mt = M0;
  for (let m = M0 + 0.00025; m < M0 + 0.7; m += 0.00025) {
    if ((m - RF) / front(m) > (mt - RF) / front(mt)) mt = m;
  }
  const st = front(mt);
  const slope = (mt - RF) / st;

  const draw = (cells, cls, from, span) => {
    for (const cell of cells) {
      if (cell.r < ytop || cell.r > y0 || cell.c < x0 || cell.c > xmax) continue;
      put(cell.c, cell.r, glyph(cell.dc, cell.dr, cell.offset), cls, from + span * cell.along);
    }
  };
  const mtop = Math.min(1, M0 + Math.sqrt((1 - S0 ** 2) / K));
  draw(rasterise((m) => xy(front(m), m), M0, 0), 'fi', 700, 1000);
  draw(rasterise((s) => xy(s, RF + slope * s), 0, st * 1.45), 'cm', 1500, 700);
  draw(rasterise((m) => xy(front(m), m), M0, mtop), 'fr', 700, 1000);
  const [tc, tr] = xy(st, mt);
  put(Math.round(tc), Math.round(tr), '@', 'tp', 2300);

  return { rows };
}
