'use strict';
// "Ask for knobs": two ways to iterate with Claude, drawn as a plate in pen and coloured pencil.
// pele lays out prompting.mmd and knobs.mmd; this script draws each state as a thing on a wall or a desk,
// and each step as an ink line that stops short of what it points at. Words sit on clean paper.
//
//   cd tools && npm install   once, for @napi-rs/canvas and pele
//   node plate.js          draws out/ask-for-knobs.png (1800 x 2250) and a 1080 px preview
//   node plate.js --fast   the same at half the size, for a quick look
//
// The drawing kit in tools/ is Kevin Ngo's, from github.com/kevintngo/statechart-art (MIT, see tools/LICENSE-*).

const path = require('path');
const { plate } = require('./tools/lib/storybook');
const { layOut } = require('./tools/lib/layout');
const { capsule } = require('./tools/lib/people');
const D = require('./tools/lib/draw');
const Lt = require('./tools/lib/letter');

const FAST = process.argv.includes('--fast');
const HERE = __dirname;

// ---- the look
const PAPER = '#f4f3ee';
const INK = '#1d1a1e';
const ORANGE = '#b64b00';
const W = 180, H = 225; // mm, a 4:5 portrait plate

// ---- the words
const WORDS = {
  title: 'Ask for knobs',
  subtitle: 'two ways to iterate on an image with Claude',
  left: 'one at a time',
  right: 'many at once',
  prompting: {
    ask: ['ask for an image', '“a halftone background”'],
    one: 'inspect one result',
    notQuite: '“a bit less”',
  },
  knobs: {
    ask: ['ask for a tool', '“give me some knobs”'],
    knobs: 'turn the knobs',
    many: 'explore variations',
  },
};

// ---- small geometry helpers
const rect = (cx, cy, w, h) => [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
const rot = (pts, cx, cy, a) => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const wobble = (pts, R, amp) => D.resample([...pts, pts[0]], 2.2).slice(0, -1).map(([x, y]) => [x + R.gauss(0, amp), y + R.gauss(0, amp)]);

// A label on clean paper: the paper is cleared under the words first.
function words(P, text, x, y, o = {}) {
  const face = o.face || 'serif-bold', size = o.size || 3.4, w = Lt.measure(text, face, size);
  if (o.clear !== false) P.paper([D.rrect(x - w / 2 - 1.4, y - size * 0.95, x + w / 2 + 1.4, y + size * 0.45, 1)]);
  Lt.write(P.S, text, x, y, { face, size, align: 'center', color: o.color || INK, slant: o.slant || 0 });
}

// A halftone image: dots on a hexagonal grid, each dot as big as the tone f(u, v) asks for, u and v in 0..1.
function halftone(P, cx, cy, w, h, a, f, o = {}) {
  const pitch = o.pitch ?? 1.05, pen = P.pen(o.nib ?? 0.22, o.color || INK), big = o.big ?? 2.4;
  for (let row = 0, y = -h / 2 + pitch / 2; y < h / 2; row++, y += pitch * 0.866) {
    for (let x = -w / 2 + pitch / 2 + (row % 2) * pitch / 2; x < w / 2; x += pitch) {
      const t = f(x / w + 0.5, y / h + 0.5);
      if (t < 0.06) continue;
      const [px, py] = rot([[cx + x, cy + y]], cx, cy, a)[0];
      pen.dot([px, py], { size: 0.35 + t * big });
    }
  }
}

// Tones for the prints: rings from a corner, or bands across, like the site's background.
const rings = (ox, oy, freq, phase = 0) => (u, v) => { const d = Math.hypot(u - ox, v - oy); return Math.max(0, Math.cos(d * freq + phase)) ** 2 * Math.max(0, 1 - d * 0.7); };
const bands = (ang, freq, phase = 0) => (u, v) => { const s = u * Math.cos(ang) + v * Math.sin(ang); return Math.max(0, Math.sin(s * freq + phase)) ** 3; };

// A print on paper with a margin, its image in halftone. Returns its box, for the lines to stop short of.
function print(P, cx, cy, w, h, a, tone, o = {}) {
  const sheet = rot(rect(cx, cy, w, h), cx, cy, a);
  if (o.shadow !== false) P.splash([rot(rect(cx + 0.9, cy + 1.1, w, h), cx, cy, a)], '#c9c4b8', { pressure: 0.45, passes: 1 });
  P.shape([sheet], { fill: 'paper', w: o.w ?? 0.8 });
  halftone(P, cx, cy, w - (o.margin ?? 3), h - (o.margin ?? 3), a, tone, o);
  return box(sheet);
}
const box = (pts) => ({ x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), y1: Math.max(...pts.map((p) => p[1])) });

// A note card pinned to the wall, with the request written on it.
function note(P, cx, cy, lines, o = {}) {
  const w = o.w ?? 46, h = o.h ?? 17, a = o.a ?? -0.02;
  const card = o.crumpled ? wobble(rot(rect(cx, cy, w, h), cx, cy, a), P.R, 0.35) : rot(rect(cx, cy, w, h), cx, cy, a);
  P.splash([rot(rect(cx + 0.8, cy + 1, w, h), cx, cy, a)], '#c9c4b8', { pressure: 0.4, passes: 1 });
  P.shape([card], { fill: 'paper', w: 0.9 });
  if (o.crumpled) for (const [x0, y0, x1, y1] of [[-0.3, -0.5, -0.05, 0.1], [0.15, -0.5, 0.32, 0.5], [-0.5, 0.2, -0.1, 0.45]])
    P.ink([[cx + x0 * w, cy + y0 * h], [cx + (x0 + x1) / 2 * w + P.R.gauss(0, 0.6), cy + (y0 + y1) / 2 * h], [cx + x1 * w, cy + y1 * h]], { nib: 0.1, color: '#8a8478' });
  P.dot(cx, cy - h / 2 + 2.2, 1.1, o.pin || INK);
  words(P, lines[0], cx, cy + 0.6, { size: 3.6 });
  if (lines[1]) words(P, lines[1], cx, cy + 5.4, { face: 'serif', size: 2.9, color: '#4b4448', slant: 0.22 });
  return box(card);
}

// A bulldog clip on the string, holding the print.
function clip(P, x, y) {
  P.black([[[x - 3.4, y - 1.2], [x + 3.4, y - 1.2], [x + 3.0, y + 2.4], [x - 3.0, y + 2.4]]], { w: 0.4 });
  for (const sd of [-1, 1]) P.ink([[x + sd * 2.2, y - 1.2], [x + sd * 1.6, y - 3.6], [x + sd * 0.4, y - 4.2]], { nib: 0.22 });
}

// A magnifying glass, for looking hard at one result.
function lens(P, cx, cy, r, a) {
  const handle = [[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a) * (r + 7), cy + Math.sin(a) * (r + 7)]];
  P.ink(handle, { nib: 1.1 });
  P.ink(handle, { nib: 0.6, color: '#6d625a' });
  P.colour([D.ell(cx, cy, r, r)], '#d8e4e8', { pressure: 0.35, passes: 1 });
  P.outline([D.ell(cx, cy, r, r)], { nib: 0.45 });
  P.outline([D.ell(cx, cy, r - 0.9, r - 0.9)], { nib: 0.12 });
}

// A hand coming in from the edge of the plate: a sleeve, a cuff, and a hand from wrist to fingertips.
function hand(P, shoulder, wrist, o = {}) {
  const a = Math.atan2(wrist[1] - shoulder[1], wrist[0] - shoulder[0]), s = o.side ?? 1;
  const at = (u, v) => [wrist[0] + u * Math.cos(a) - v * s * Math.sin(a), wrist[1] + u * Math.sin(a) + v * s * Math.cos(a)];
  P.shape([capsule(shoulder, wrist, 3.4, 3.0)], { fill: o.sleeve || 'paper', w: 0.9 });
  const palm = D.curve([[0.6, -2.3], [3.6, -2.7], [6.6, -2.2], [8.0, -0.9], [7.8, 0.6], [6.4, 1.4], [5.6, 2.3], [6.8, 3.6], [6.0, 4.5], [3.6, 3.4], [0.6, 2.4]].map(([u, v]) => at(u, v)), true, 0.4);
  P.shape([palm], { fill: 'paper', w: 0.85 });
  P.ink([at(5.2, -0.6), at(7.2, -0.4)], { nib: 0.12 });
  P.ink([at(5.0, 0.6), at(6.6, 0.8)], { nib: 0.12 });
  P.ink([at(0.2, -3.0), at(0.2, 3.0)], { nib: 0.5 });
}

// A small control box: three rotary knobs and two faders, the caps in orange.
function controls(P, cx, cy, label) {
  const w = 58, h = 30, a = 0.0;
  const body = D.rrect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 2.2);
  P.splash([D.rrect(cx - w / 2 + 1.2, cy - h / 2 + 1.6, cx + w / 2 + 1.2, cy + h / 2 + 1.6, 2.2)], '#c9c4b8', { pressure: 0.5, passes: 1 });
  P.shape([body], { fill: '#e7e2d6', w: 1.1 });
  P.ink([[cx - w / 2 + 1.6, cy + h / 2 - 3.2], [cx + w / 2 - 1.6, cy + h / 2 - 3.2]], { nib: 0.14 });
  // the tape across the top, with what it is
  const tw = Lt.measure(label, 'serif-bold', 3.3) + 6, tape = rot(rect(cx, cy - h / 2 + 0.6, tw, 6), cx, cy - h / 2, -0.015);
  P.shape([tape], { fill: 'paper', w: 0.5 });
  Lt.write(P.S, label, cx, cy - h / 2 + 1.9, { face: 'serif-bold', size: 3.3, align: 'center', color: INK });
  // knobs
  const knob = (x, y, r, turn) => {
    for (let i = 0; i <= 8; i++) { const t = Math.PI * 0.75 + (i / 8) * Math.PI * 1.5; P.ink([[x + Math.cos(t) * (r + 0.9), y + Math.sin(t) * (r + 0.9)], [x + Math.cos(t) * (r + 1.9), y + Math.sin(t) * (r + 1.9)]], { nib: 0.12 }); }
    P.shape([D.ell(x, y, r, r)], { fill: ORANGE, w: 0.8 });
    P.colour([D.ell(x - r * 0.25, y - r * 0.3, r * 0.45, r * 0.35)], '#f0b98f', { pressure: 0.5, passes: 1 });
    const t = Math.PI * 0.75 + turn * Math.PI * 1.5;
    P.ink([[x + Math.cos(t) * r * 0.25, y + Math.sin(t) * r * 0.25], [x + Math.cos(t) * r * 0.95, y + Math.sin(t) * r * 0.95]], { nib: 0.45 });
  };
  knob(cx - 19, cy + 1.6, 3.6, 0.2); knob(cx - 7.5, cy + 1.6, 3.6, 0.55); knob(cx + 4, cy + 1.6, 3.6, 0.85);
  // faders
  for (const [x, t] of [[cx + 15, 0.35], [cx + 22, 0.7]]) {
    const y0 = cy - 6.4, y1 = cy + 8.6;
    P.black([D.rrect(x - 0.7, y0, x + 0.7, y1, 0.7)], { w: 0.3 });
    for (let i = 0; i <= 5; i++) P.ink([[x + 1.6, y0 + (i / 5) * (y1 - y0)], [x + 2.6, y0 + (i / 5) * (y1 - y0)]], { nib: 0.1 });
    const y = y1 - t * (y1 - y0);
    P.shape([D.rrect(x - 2.2, y - 1.3, x + 2.2, y + 1.3, 0.5)], { fill: ORANGE, w: 0.6 });
    P.ink([[x - 1.6, y], [x + 1.6, y]], { nib: 0.14, color: '#fff3e4' });
  }
  return box(body);
}

// A loose contact sheet: a grid of prints, each one a small step from its neighbours.
function contactSheet(P, cx, cy) {
  const cols = 4, rows = 3, w = 13, h = 10, gx = 1.8, gy = 1.8, out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = cx + (c - (cols - 1) / 2) * (w + gx) + P.R.gauss(0, 0.35), y = cy + (r - (rows - 1) / 2) * (h + gy) + P.R.gauss(0, 0.35);
    const i = r * cols + c, tone = i % 2 ? bands(0.5 + c * 0.35, 9 + r * 3, r) : rings(0.95 - c * 0.12, 0.05 + r * 0.2, 11 + c * 3, i * 0.6);
    out.push(print(P, x, y, w, h, P.R.gauss(0, 0.012), tone, { pitch: 0.72, big: 1.5, margin: 1.8, w: 0.55, nib: 0.18 }));
  }
  return { x0: Math.min(...out.map((b) => b.x0)), x1: Math.max(...out.map((b) => b.x1)), y0: Math.min(...out.map((b) => b.y0)), y1: Math.max(...out.map((b) => b.y1)) };
}

// A wire bin with crumpled rounds in it and around it.
function bin(P, cx, by, k = 1) {
  const top = 15 * k, bot = 11 * k, h = 14 * k, body = [[cx - top / 2, by - h], [cx + top / 2, by - h], [cx + bot / 2, by], [cx - bot / 2, by]];
  for (const [x, y, r] of [[cx - 3.6 * k, by - h - 1.4 * k, 3.2 * k], [cx + 2.8 * k, by - h - 2.2 * k, 3.4 * k], [cx - 0.2 * k, by - h - 4.4 * k, 2.8 * k], [cx + 11.5 * k, by - 1.8 * k, 2.4 * k]]) {
    const ball = wobble(D.ell(x, y, r, r * 0.86, 0, 18), P.R, 0.32);
    P.shape([ball], { fill: 'paper', w: 0.7 });
    halftone(P, x, y, r * 1.2, r, 0.3, rings(0.2, 0.2, 12), { pitch: 0.7, big: 1.0, nib: 0.14, color: '#6d6870' });
    P.ink([[x - r * 0.5, y - r * 0.1], [x, y + r * 0.2], [x + r * 0.4, y - r * 0.3]], { nib: 0.12 });
  }
  P.shape([body], { fill: 'none', w: 0.9 });
  for (let i = 1; i < 7; i++) { const t = i / 7; P.ink([[cx - top / 2 + t * top, by - h], [cx - bot / 2 + t * bot, by]], { nib: 0.14 }); }
  P.ink([[cx - top / 2 - 0.4, by - h], [cx + top / 2 + 0.4, by - h]], { nib: 0.5 });
}

// ---- lines between things: pele's route, cut back to stop short of each thing, with an arrowhead.
function cut(pts, from, to, gap) {
  const inside = (b, [x, y]) => b && x > b.x0 - gap && x < b.x1 + gap && y > b.y0 - gap && y < b.y1 + gap;
  let p = D.resample(pts, 0.4);
  while (p.length > 2 && inside(from, p[1])) p = p.slice(1);
  while (p.length > 2 && inside(to, p[p.length - 2])) p = p.slice(0, -1);
  return p;
}
function arrowHead(P, tip, ang, len, color) {
  const c = Math.cos(ang), s = Math.sin(ang), pt = (u, v) => [tip[0] - u * c - v * s, tip[1] - u * s + v * c];
  const head = [pt(0, 0), pt(len, len * 0.42), pt(len * 0.62, 0), pt(len, -len * 0.42)];
  P.colour([head], color, { passes: 2, pressure: 0.95 });
  P.outline([head], { nib: 0.2, color });
}
function step(P, pts, from, to, o = {}) {
  const p = cut(pts, from, to, o.gap ?? 2.4), color = o.color || INK;
  P.ink(D.curve(D.resample(p, 3), false, 0.35), { nib: o.nib ?? 0.36, color });
  const a = p[p.length - 1], b = p[Math.max(0, p.length - 6)];
  arrowHead(P, a, Math.atan2(a[1] - b[1], a[0] - b[0]), o.head ?? 3.2, color);
}

async function main() {
  const charts = {};
  for (const name of ['prompting', 'knobs']) charts[name] = await layOut(path.join(HERE, name + '.mmd'), { face: 'Kevin Serif Bold', svgOut: path.join(HERE, 'out', name + '-pele.svg') });

  const P = plate({ id: 'ask-for-knobs', w: W, h: H, ppm: FAST ? 5 : 10, seed: 'ask-for-knobs-1', paper: { base: PAPER, tooth: 0.3, fibre: 0.4 } });

  // One scale for both charts, so the two flows line up; each is centred in its own column.
  const top = 50, height = 158, colW = 84;
  const k = Math.min(...Object.values(charts).map((L) => Math.min(colW / L.width, height / L.height)));
  const place = (L, cx) => ({ k, P: ([x, y]) => [cx + (x - L.width / 2) * k, top + y * k] });
  const ml = place(charts.prompting, 47), mr = place(charts.knobs, 133);
  const node = (L, m, id) => { const n = L.nodes.find((q) => q.id === id); return m.P([n.cx, n.cy]); };
  const edge = (L, m, i) => L.edges[i].pts.map(m.P);
  const label = (L, m, i) => { const l = L.labels.find((q) => q.edge === L.edges[i].id); return m.P([l.x + l.w / 2, l.y + l.h / 2]); };

  // the heading
  P.text(WORDS.title, 12, 22, { size: 10 });
  P.italic(WORDS.subtitle, 12.6, 31, { face: 'serif-bold', size: 4.2 });
  P.ink([[12, 36], [168, 36]], { nib: 0.16 });
  words(P, WORDS.left, 47, 45, { size: 4.4, slant: 0.22 });
  words(P, WORDS.right, 133, 45, { size: 4.4, slant: 0.22, color: ORANGE });
  P.ink([[90, 42], [90, 214]], { nib: 0.1, color: '#b9b3a6' });

  // ---- left: prompting, one result at a time
  {
    const L = charts.prompting, m = ml, W_ = WORDS.prompting;
    const [ax, ay] = node(L, m, 'ask'), [ox, oy] = node(L, m, 'one'), [gx, gy] = node(L, m, 'bin');
    const boxes = {
      ask: { x0: ax - 23, x1: ax + 23, y0: ay - 9, y1: ay + 9 },
      one: { x0: ox - 18, x1: ox + 18, y0: oy - 14, y1: oy + 20 },
      bin: { x0: gx - 12, x1: gx + 12, y0: gy - 15, y1: gy + 12 },
    };
    step(P, edge(L, m, 0), boxes.ask, boxes.one);
    step(P, edge(L, m, 1), boxes.one, boxes.bin);
    step(P, edge(L, m, 2), boxes.bin, boxes.ask, { nib: 0.5 });
    note(P, ax, ay, W_.ask, { a: -0.015 });
    // the one result, hung from a clip, looked at hard
    P.curve([[ox - 22, oy - 17.2], [ox - 8, oy - 15.6], [ox + 8, oy - 15.6], [ox + 22, oy - 17.2]], { nib: 0.16 });
    for (const x of [ox - 22, ox + 22]) P.dot(x, oy - 17.2, 0.9);
    print(P, ox, oy - 1, 30, 24, 0.012, rings(0.92, 0.08, 13), { pitch: 1.0, big: 2.4 });
    clip(P, ox, oy - 13.2);
    lens(P, ox - 8, oy + 3, 5.2, 2.95);
    hand(P, [-6, oy + 10], [ox - 25.4, oy + 7.4], { side: 1, sleeve: '#d9d4c8' });
    words(P, W_.one, ox, oy + 17.4, { size: 3.6 });
    bin(P, gx, gy + 11, 1.4);
    for (const i of [0, 1, 2]) words(P, L.labels.find((q) => q.edge === L.edges[i].id).lines.map((q) => q.text).join(' '), ...label(L, m, i), { size: 3.2, slant: 0.22 });
    const [nx, ny] = label(L, m, 1);
    words(P, W_.notQuite, nx, ny + 4.4, { face: 'serif', size: 2.9, color: '#4b4448', slant: 0.22 });
  }

  // ---- right: a tool, many results at once
  {
    const L = charts.knobs, m = mr, W_ = WORDS.knobs;
    const [ax, ay] = node(L, m, 'ask'), [kx, ky] = node(L, m, 'knobs'), [vx, vy] = node(L, m, 'many');
    const boxes = {
      ask: { x0: ax - 23, x1: ax + 23, y0: ay - 9, y1: ay + 9 },
      knobs: { x0: kx - 29, x1: kx + 29, y0: ky - 18, y1: ky + 15 },
      many: { x0: vx - 30, x1: vx + 30, y0: vy - 17, y1: vy + 21 },
    };
    step(P, edge(L, m, 0), boxes.ask, boxes.knobs);
    step(P, edge(L, m, 1), boxes.knobs, boxes.many, { color: ORANGE, nib: 0.6 });
    step(P, edge(L, m, 2), boxes.many, boxes.knobs, { color: ORANGE, nib: 0.6 });
    step(P, edge(L, m, 3), boxes.knobs, boxes.ask, { nib: 0.24, head: 2.6 });
    note(P, ax, ay, W_.ask, { a: 0.012, pin: ORANGE });
    controls(P, kx, ky, W_.knobs);
    hand(P, [184, ky + 26], [kx + 26.4, ky + 6.4], { side: 1, sleeve: ORANGE });
    contactSheet(P, vx, vy - 1);
    words(P, W_.many, vx, vy + 20, { size: 3.6 });
    for (const i of [0, 1, 2, 3]) words(P, L.labels.find((q) => q.edge === L.edges[i].id).lines.map((q) => q.text).join(' '), ...label(L, m, i), { size: 3.2, slant: 0.22, color: i === 1 || i === 2 ? ORANGE : INK });
  }

  const out = await P.finish(path.join(HERE, 'out', 'ask-for-knobs.png'), { sizes: [['-preview.png', 1080]] });
  console.log(out);
}

main().catch((e) => { console.error(e); process.exit(1); });
