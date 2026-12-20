// Writes the Christmas paper-tree artwork as standalone SVG files (for Figma and social posts).
// Usage: node scripts/export-xmas-assets.mjs [outDir]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  BALLS, buildTree, CLUSTER_H, CLUSTER_TREES, CLUSTER_W, PALETTES, SNOWFLAKES, STAR_COLOR,
  ballDefs, ballSvg, blurDef, flakePath, gradientDefs, treeSvg,
} from '../src/components/paper-trees/geometry.ts';

const out = process.argv[2] ?? 'promo-concepts/figma-assets';
mkdirSync(out, { recursive: true });
const svg = (w, h, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 4}" height="${h * 4}"><defs>${defs}</defs>${body}</svg>\n`;
const write = (name, content) => writeFileSync(join(out, name), content);
const flakes = (color) => `<g stroke="${color}" fill="none" stroke-linecap="round" stroke-width="1.4">${SNOWFLAKES.map((fl) => `<path d="${flakePath(fl)}"/>`).join('')}</g>`;

for (const [name, palette] of Object.entries(PALETTES)) {
  const id = name;
  const treeDefs = gradientDefs(id, palette, CLUSTER_TREES) + CLUSTER_TREES.map((t, i) => blurDef(id, i, t.h)).join('');

  // Whole group of trees, baubles and snowflakes, as on the banner.
  write(`cluster-${name}.svg`, svg(CLUSTER_W, CLUSTER_H + 12, CLUSTER_TREES.map((t, i) => treeSvg(t, palette, id, i, true)).join('') + ballSvg(id) + flakes('#f6ead4'), treeDefs + ballDefs(id)));

  // The same trees one by one, cropped tight: tall hero, two mids, two far trees.
  // Order matches CLUSTER_TREES.
  const names = ['far-left', 'far-right', 'mid-left', 'mid-right', 'hero'];
  CLUSTER_TREES.forEach((darkTree, i) => {
    // Single trees keep full colour; only the grouped cluster tints the back ones.
    const t = buildTree(darkTree.cx, darkTree.base, darkTree.h, darkTree.w, 0);
    const pad = 8;
    const x = t.cx - t.w - pad;
    const y = t.base - t.h - t.h * 0.06 - pad;
    const w = t.w * 2 + pad * 2;
    const h = t.h + t.h * 0.06 + pad * 2;
    // A tree keeps its depth tint: the far ones are darker. A flat full-colour copy is added below.
    write(`tree-${names[i]}-${name}.svg`, svg(w, h, `<g transform="translate(${-x} ${-y})">${treeSvg(t, palette, id, i, true)}</g>`, gradientDefs(id, palette, [t, t, t, t, t].map(() => t)) + blurDef(id, i, t.h)));
  });
}

// Loose pieces, colour independent.
const id = 'x';
write('bauble-white.svg', svg(30, 30, `<circle cx="15" cy="15" r="13" fill="url(#wb${id})"/>`, ballDefs(id)));
write('bubble-glass.svg', svg(40, 40, ballSvg(id).split('/>').filter((p) => p.includes('url(#gl')).map((p) => p.replace(/cx="[\d.]+" cy="[\d.]+" r="[\d.]+"/, 'cx="20" cy="20" r="18"') + '/>').join('') + `<ellipse cx="13.7" cy="12.8" rx="5" ry="2.9" fill="#fff" opacity=".7" transform="rotate(-30 13.7 12.8)"/>`, ballDefs(id)));
write('snowflake-cream.svg', svg(20, 20, `<path d="${flakePath({ cx: 10, cy: 10, r: 8 })}" stroke="#f6ead4" fill="none" stroke-width="1.4" stroke-linecap="round"/>`));
write('snowflake-white.svg', svg(20, 20, `<path d="${flakePath({ cx: 10, cy: 10, r: 8 })}" stroke="#fff" fill="none" stroke-width="1.4" stroke-linecap="round"/>`));
const starPts = Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 2.6 : 6; const a = (Math.PI / 5) * k - Math.PI / 2; return `${(7 + r * Math.cos(a)).toFixed(2)},${(7.4 + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
write('star-gold.svg', svg(14, 14, `<polygon points="${starPts}" fill="${STAR_COLOR}"/>`));
console.log('wrote to', out);
