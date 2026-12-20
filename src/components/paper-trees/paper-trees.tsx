'use client';
import { useEffect, useId, useState } from 'react';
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

/** One whole cluster in one palette. The red and green copies are stacked and cross-faded. */
const Layer = ({ palette, visible, id }: { palette: Palette; visible: boolean; id: string }) => (
  <g className="paper-layer" style={{ opacity: visible ? 1 : 0 }}>
    {CLUSTER_TREES.map((tree, index) => {
      const c = treeColors(palette, tree.shade);
      return (
        <g key={index} className="paper-tree" style={{ animationDelay: `${-index * 0.9}s` }}>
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
          <rect x={tree.trunk.x} y={tree.trunk.y} width={tree.trunk.w} height={tree.trunk.h} fill={c.trunk} />
          {tree.tiers.map((tier, t) => (
            <g key={t}>
              <path d={`${tier.left} ${tier.right}`} fill={c.shadow} opacity=".5" transform={`translate(${tier.shadowShift[0]} ${tier.shadowShift[1]})`} />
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
 * Layered paper-cut fir trees that turn from red to green and back every few seconds.
 * Fills the box it is placed in, centred horizontally and sitting on its bottom edge.
 */
export const PaperTrees = ({ intervalMs = 5000, className = '' }: { intervalMs?: number; className?: string }) => {
  const id = useId().replace(/:/g, '');
  const [theme, setTheme] = useState<'red' | 'green'>('red');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      // No point repainting a banner nobody can see.
      if (!document.hidden) setTheme((current) => (current === 'red' ? 'green' : 'red'));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return (
    <svg
      viewBox={`0 0 ${CLUSTER_W} ${CLUSTER_H}`}
      preserveAspectRatio="xMidYMax meet"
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
      <Layer palette={PALETTES.red} visible={theme === 'red'} id={`${id}r`} />
      <Layer palette={PALETTES.green} visible={theme === 'green'} id={`${id}g`} />
      {BALLS.map((b, index) => (
        <g key={index} className={b.glass ? 'paper-float' : undefined} style={{ animationDelay: `${-index * 1.3}s` }}>
          <circle cx={b.x} cy={b.y} r={b.r} fill={b.glass ? `url(#gl${id})` : `url(#wb${id})`} stroke={b.glass ? '#fff' : undefined} strokeOpacity={b.glass ? 0.55 : undefined} />
          {b.glass && (
            <ellipse cx={b.x - b.r * 0.35} cy={b.y - b.r * 0.4} rx={b.r * 0.28} ry={b.r * 0.16} fill="#fff" opacity=".7" transform={`rotate(-30 ${b.x - b.r * 0.35} ${b.y - b.r * 0.4})`} />
          )}
        </g>
      ))}
      <g stroke="#f6ead4" fill="none" strokeLinecap="round" opacity=".7">
        {SNOWFLAKES.map((flake, index) => (
          <path key={index} d={flakePath(flake)} />
        ))}
      </g>
    </svg>
  );
};
