'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useFestiveSeason } from '../hero-festive/hero-festive';

// Calm snow over the whole page. A few faint flakes always fall; while someone reads
// some of the sections a light wind pushes them sideways for a while.
const chanceForSection = 0.5;
const settleMs = 900;
const gustMs = 12000;
const maxFlakes = 30;

const random = (min: number, max: number) => min + Math.random() * (max - min);

export const FestiveDrift = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const isFestive = useFestiveSeason();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    // Each section is picked (or not) once, the first time it is read.
    const picked = new WeakMap<Element, boolean>();
    const played = new WeakSet<Element>();
    let frame = 0;
    let settleTimer = 0;
    let gustTimer = 0;
    let current: Element | null = null;
    let width = 0;
    let height = 0;
    let flakes: { x: number; y: number; radius: number; wind: number; fall: number; phase: number; opacity: number }[] = [];
    // 0 is still air; the wind eases towards `windTarget` (-1 or 1 during a gust).
    let wind = 0;
    let windTarget = 0;
    let previousTime = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      context.setTransform(1, 0, 0, 1, 0, 0);
      // Fewer on phones, so it never crowds the content.
      const count = Math.min(Math.round(width / 55), maxFlakes);
      flakes = Array.from({ length: count }, () => ({
        x: random(0, width),
        y: random(0, height),
        radius: random(0.8, 2),
        wind: random(24, 55),
        fall: random(9, 20),
        phase: random(0, Math.PI * 2),
        opacity: random(0.14, 0.36),
      }));
    };

    const draw = (time: number) => {
      frame = window.requestAnimationFrame(draw);
      if (previousTime && time - previousTime < 30) return;
      const elapsed = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      wind += (windTarget - wind) * Math.min(elapsed * 0.8, 1);
      context.clearRect(0, 0, width, height);
      context.fillStyle = '#ffffff';

      for (const flake of flakes) {
        // A small constant sway keeps still air looking alive.
        const sway = Math.sin(time / 2600 + flake.phase) * 8;
        flake.x = (flake.x + (wind * flake.wind + sway) * elapsed + width) % width;
        flake.y = (flake.y + (flake.fall + Math.sin(time / 1400 + flake.phase) * 4) * elapsed + height) % height;
        context.globalAlpha = flake.opacity;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
      }
    };

    const calm = () => {
      window.clearTimeout(gustTimer);
      windTarget = 0;
    };

    const gust = () => {
      windTarget = Math.random() < 0.5 ? 1 : -1;
      window.clearTimeout(gustTimer);
      gustTimer = window.setTimeout(calm, gustMs);
    };

    const readSection = () => {
      const section = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)?.closest('section') ?? null;
      // Heroes have their own snow.
      if (!section || section.matches('.hero, .page-hero')) return;
      if (!picked.has(section)) picked.set(section, Math.random() < chanceForSection);
      if (!picked.get(section) || played.has(section)) return;
      played.add(section);
      current = section;
      gust();
    };

    const handleScroll = () => {
      window.clearTimeout(settleTimer);
      if (current) {
        const { top, bottom } = current.getBoundingClientRect();
        if (bottom < window.innerHeight * 0.3 || top > window.innerHeight * 0.7) {
          current = null;
          calm();
        }
      }
      settleTimer = window.setTimeout(readSection, settleMs);
    };

    resize();
    frame = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.clearTimeout(settleTimer);
      window.clearTimeout(gustTimer);
      window.cancelAnimationFrame(frame);
    };
  }, [isFestive, pathname]);

  if (!isFestive) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[35] h-full w-full"
      aria-hidden="true"
    />
  );
};
