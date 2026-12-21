'use client';
import { useEffect, useId, useRef, useState } from 'react';
import {
  BALLS,
  CLUSTER_H,
  CLUSTER_TREES,
  CLUSTER_W,
  PALETTES,
  SNOWFLAKES,
  STAR_COLOR,
  flakePath,
  treeColors,
  type Palette,
} from './geometry';

const HERO_INDEX = CLUSTER_TREES.length - 1;

/** One whole cluster in one palette. The red and green copies are stacked and cross-faded. */
const Layer = ({ palette, visible, id, single, running }: { palette: Palette; visible: boolean; id: string; single: boolean; running: boolean }) => (
  <g className="paper-layer" style={{ opacity: visible ? 1 : 0 }}>
    {CLUSTER_TREES.map((tree, index) => {
      if (single && index !== HERO_INDEX) return null;
      const c = treeColors(palette, tree.shade);
      return (
        <g key={index} className="paper-tree" style={{ animationDelay: `${-index * 0.9}s`, animationPlayState: running ? 'running' : 'paused' }}>
          <defs>
            <linearGradient id={`l${id}${index}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c.mid} />
              <stop offset="1" stopColor={c.dark} />
            </linearGradient>
            <linearGradient id={`r${id}${index}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c.light} />
              <stop offset="1" stopColor={c.mid} />
            </linearGradient>
          </defs>
          <path d={tree.shadow.d} fill={c.shadow} opacity=".4" transform={`translate(${tree.shadow.shift[0]} ${tree.shadow.shift[1]})`} />
          <rect x={tree.trunk.x} y={tree.trunk.y} width={tree.trunk.w} height={tree.trunk.h} fill={c.trunk} />
          {tree.tiers.map((tier, t) => (
            <g key={t}>
              <path d={tier.left} fill={`url(#l${id}${index})`} />
              <path d={tier.right} fill={`url(#r${id}${index})`} />
              <path d={tier.crease} stroke={c.crease} strokeWidth="1.2" opacity=".7" fill="none" />
              <path d={tier.inner} fill={c.light} opacity=".18" />
            </g>
          ))}
          <path d={tree.star} fill={STAR_COLOR} className="paper-star" />
        </g>
      );
    })}
  </g>
);

/**
 * Layered paper-cut fir trees, green by default. With `cycle` they turn red and back every few seconds.
 * Fills the box it is placed in, centred horizontally and sitting on its bottom edge.
 */
export const PaperTrees = ({ cycle = false, intervalMs = 5000, className = '', single = false }: { cycle?: boolean; intervalMs?: number; className?: string; single?: boolean }) => {
  const id = useId().replace(/:/g, '');
  const [theme, setTheme] = useState<'red' | 'green'>('green');
  const svgRef = useRef<SVGSVGElement>(null);
  // The sway only runs while the trees are on screen and the tab is in front.
  const [isOnScreen, setIsOnScreen] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const observer = new IntersectionObserver((entries) => setIsOnScreen(entries[entries.length - 1].isIntersecting));
    observer.observe(svg);
    const onVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  const running = isOnScreen && isTabVisible;

  useEffect(() => {
    if (!cycle || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      // No point repainting a banner nobody can see.
      if (!document.hidden) setTheme((current) => (current === 'red' ? 'green' : 'red'));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [cycle, intervalMs]);

  return (
    <svg
      ref={svgRef}
      viewBox={single ? '110 10 132 175' : `0 0 ${CLUSTER_W} ${CLUSTER_H}`}
      preserveAspectRatio={single ? 'xMidYMid meet' : 'xMidYMax meet'}
      className={`paper-trees pointer-events-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`gl${id}`} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".8" stopColor="#fff" stopOpacity=".18" />
          <stop offset="1" stopColor="#fff" stopOpacity=".4" />
        </radialGradient>
        <radialGradient id={`wb${id}`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="1" stopColor="#d9d0c2" />
        </radialGradient>
      </defs>
      {/* Only the colour(s) in use are drawn: a second, hidden copy would double the painting. */}
      {(cycle || theme === 'red') && <Layer palette={PALETTES.red} visible={theme === 'red'} id={`${id}r`} single={single} running={running} />}
      <Layer palette={PALETTES.green} visible={theme === 'green'} id={`${id}g`} single={single} running={running} />
      {!single && BALLS.map((b, index) => (
        <g key={index} className={b.glass ? 'paper-float' : undefined} style={{ animationDelay: `${-index * 1.3}s` }}>
          <circle cx={b.x} cy={b.y} r={b.r} fill={b.glass ? `url(#gl${id})` : `url(#wb${id})`} stroke={b.glass ? '#fff' : undefined} strokeOpacity={b.glass ? 0.55 : undefined} />
          {b.glass && (
            <ellipse cx={b.x - b.r * 0.35} cy={b.y - b.r * 0.4} rx={b.r * 0.28} ry={b.r * 0.16} fill="#fff" opacity=".7" transform={`rotate(-30 ${b.x - b.r * 0.35} ${b.y - b.r * 0.4})`} />
          )}
        </g>
      ))}
      {!single && <g stroke="#f6ead4" fill="none" strokeLinecap="round" opacity=".7">
        {SNOWFLAKES.map((flake, index) => (
          <path key={index} d={flakePath(flake)} />
        ))}
      </g>}
    </svg>
  );
};
