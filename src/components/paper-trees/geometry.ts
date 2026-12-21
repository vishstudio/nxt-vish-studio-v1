// Folded-paper Christmas trees. Pure data and strings (no React), so the same artwork can feed
// the live banner and the SVG files exported for social posts (scripts/export-xmas-assets.mjs).

export type Palette = { l: string; m: string; d: string; x: string; sh: string; trunk: string };

export const PALETTES: Record<'red' | 'green', Palette> = {
  red: { l: '#d23a50', m: '#b01c32', d: '#7d0f20', x: '#4f0814', sh: '#2a0309', trunk: '#4f0814' },
  green: { l: '#3da176', m: '#277c58', d: '#145a40', x: '#0b3727', sh: '#03160e', trunk: '#2a1b10' },
};

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = channels(a);
  const B = channels(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

/** Colours of one tree: trees further back (shade > 0) sink toward the darkest tone. */
export const treeColors = (palette: Palette, shade: number) => ({
  light: mix(palette.l, palette.x, shade),
  mid: mix(palette.m, palette.x, shade),
  dark: mix(palette.d, palette.x, shade),
  crease: mix(palette.x, palette.sh, shade),
  shadow: palette.sh,
  trunk: palette.trunk,
});

export type Tier = { left: string; right: string; crease: string; inner: string };
export type Tree = {
  cx: number;
  base: number;
  h: number;
  w: number;
  shade: number;
  trunk: { x: number; y: number; w: number; h: number };
  tiers: Tier[];
  /** One soft shadow for the whole tree: every tier outline, shifted down and right. */
  shadow: { d: string; shift: [number, number] };
  star: string;
};

const f = (n: number) => n.toFixed(1);

/** One fir of six tiers. (cx, base) is the bottom centre; w is the half-width of the widest tier. */
export const buildTree = (cx: number, base: number, h: number, w: number, shade: number): Tree => {
  const N = 6;
  const tierH = h * 0.3;
  const step = (h * 0.84 - tierH) / (N - 1);
  const topY = base - h;
  const trunkH = h * 0.1;
  const tiers: Tier[] = [];

  // Bottom tier first, so the tiers above overlap it.
  for (let i = N - 1; i >= 0; i -= 1) {
    const yt = topY + i * step;
    const yb = yt + tierH;
    const hw = w * (0.3 + (0.7 * i) / (N - 1));
    const notch = tierH * 0.16;
    const teeth = 3 + Math.round(i / 2);
    const edge = (side: number) => {
      let path = '';
      for (let t = 1; t <= teeth * 2; t += 1) {
        const k = t / (teeth * 2);
        path += ` L${f(cx + side * hw * (1 - k))} ${f(yb - notch * k + (t % 2 ? 0 : -tierH * 0.07))}`;
      }
      return path;
    };
    tiers.push({
      left: `M${cx} ${f(yt)} L${f(cx - hw)} ${f(yb)}${edge(-1)} Z`,
      right: `M${cx} ${f(yt)} L${f(cx + hw)} ${f(yb)}${edge(1)} Z`,
      crease: `M${cx} ${f(yt)} L${cx} ${f(yb - notch)}`,
      inner: `M${cx} ${f(yt + tierH * 0.25)} L${f(cx - hw * 0.62)} ${f(yb - tierH * 0.12)} L${cx} ${f(yb - notch - tierH * 0.12)} Z`,
    });
  }

  const shadow = { d: tiers.map((tier) => `${tier.left} ${tier.right}`).join(' '), shift: [w * 0.05, h * 0.03] as [number, number] };
  const s = h * 0.03;
  const star = `M${cx} ${f(topY - s * 1.4)} l${f(s * 0.45)} ${f(s)} l${f(s)} 0.5 l${f(-s * 0.75)} ${f(s * 0.75)} l${f(s * 0.27)} ${f(s)} l${f(-s)} ${f(-s * 0.55)} l${f(-s)} ${f(s * 0.55)} l${f(s * 0.27)} ${f(-s)} l${f(-s * 0.75)} ${f(-s * 0.75)} l${f(s)} -0.5 z`;
  return { cx, base, h, w, shade, trunk: { x: cx - w * 0.07, y: base - trunkH, w: w * 0.14, h: trunkH }, tiers, shadow, star };
};

/** Canvas the cluster is drawn on. It is anchored to the bottom left of its box. */
export const CLUSTER_W = 340;
export const CLUSTER_H = 170;

/** Five trees on three depth layers; the front one is the tallest. Back to front. */
export const CLUSTER_TREES: Tree[] = [
  buildTree(70, CLUSTER_H - 4, 108, 37, 0.55),
  buildTree(222, CLUSTER_H - 4, 116, 40, 0.5),
  buildTree(130, CLUSTER_H + 4, 136, 48, 0.28),
  buildTree(272, CLUSTER_H + 2, 98, 34, 0.3),
  buildTree(176, CLUSTER_H + 10, 158, 60, 0),
];

/** Round baubles and glass bubbles that sit among the trees. */
export const BALLS = [
  { x: 26, y: CLUSTER_H - 14, r: 13, glass: false },
  { x: 316, y: CLUSTER_H - 10, r: 10, glass: false },
  { x: 250, y: CLUSTER_H - 40, r: 18, glass: true },
  { x: 46, y: 50, r: 11, glass: true },
];

export const SNOWFLAKES = [
  { cx: 300, cy: 37, r: 7 },
  { cx: 104, cy: 21, r: 5 },
];

export const flakePath = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => {
  const d = r * 0.7;
  return `M${cx} ${cy - r}V${cy + r}M${cx - r} ${cy}H${cx + r}M${f(cx - d)} ${f(cy - d)}L${f(cx + d)} ${f(cy + d)}M${f(cx + d)} ${f(cy - d)}L${f(cx - d)} ${f(cy + d)}`;
};

export const STAR_COLOR = '#f0d98a';

/** Gradient + glass definitions as an SVG string, for the exported files. */
export const gradientDefs = (id: string, palette: Palette, trees: Tree[]) =>
  trees
    .map((tree, index) => {
      const c = treeColors(palette, tree.shade);
      return `<linearGradient id="l${id}${index}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.dark}"/></linearGradient><linearGradient id="r${id}${index}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.light}"/><stop offset="1" stop-color="${c.mid}"/></linearGradient>`;
    })
    .join('');

export const ballDefs = (id: string) =>
  `<radialGradient id="gl${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".8" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></radialGradient><radialGradient id="wb${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#d9d0c2"/></radialGradient>`;

/** One tree as an SVG string. `blur` adds soft shadows (nice for print, too heavy for the page). */
export const treeSvg = (tree: Tree, palette: Palette, id: string, index: number, blur: boolean) => {
  const c = treeColors(palette, tree.shade);
  const out: string[] = [`<rect x="${f(tree.trunk.x)}" y="${f(tree.trunk.y)}" width="${f(tree.trunk.w)}" height="${f(tree.trunk.h)}" fill="${c.trunk}"/>`];
  out.push(`<path d="${tree.shadow.d}" fill="${c.shadow}" opacity=".4" transform="translate(${f(tree.shadow.shift[0])} ${f(tree.shadow.shift[1])})"${blur ? ` filter="url(#b${id}${index})"` : ''}/>`);
  tree.tiers.forEach((tier) => {
    out.push(`<path d="${tier.left}" fill="url(#l${id}${index})"/><path d="${tier.right}" fill="url(#r${id}${index})"/>`);
    out.push(`<path d="${tier.crease}" stroke="${c.crease}" stroke-width="1.2" opacity=".7" fill="none"/>`);
    out.push(`<path d="${tier.inner}" fill="${c.light}" opacity=".18"/>`);
  });
  out.push(`<path d="${tree.star}" fill="${STAR_COLOR}"/>`);
  return out.join('');
};

export const blurDef = (id: string, index: number, h: number) =>
  `<filter id="b${id}${index}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${Math.max(h / 60, 1.5).toFixed(1)}"/></filter>`;

export const ballSvg = (id: string) =>
  BALLS.map((b) =>
    b.glass
      ? `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="url(#gl${id})" stroke="#fff" stroke-opacity=".55"/><ellipse cx="${f(b.x - b.r * 0.35)}" cy="${f(b.y - b.r * 0.4)}" rx="${f(b.r * 0.28)}" ry="${f(b.r * 0.16)}" fill="#fff" opacity=".7" transform="rotate(-30 ${f(b.x - b.r * 0.35)} ${f(b.y - b.r * 0.4)})"/>`
      : `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="url(#wb${id})"/>`,
  ).join('');
