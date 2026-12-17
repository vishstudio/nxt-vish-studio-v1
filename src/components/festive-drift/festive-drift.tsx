'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useFestiveSeason } from '../hero-festive/hero-festive';

// A light gust of snow that blows past while someone is reading some of the sections.
const flakeCount = 22;
const chanceForSection = 0.5;
const settleMs = 900;
const gustMs = 12000;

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
    let fadeTimer = 0;
    let current: Element | null = null;

    const stop = () => {
      window.clearTimeout(gustTimer);
      canvas.style.opacity = '0';
      window.clearTimeout(fadeTimer);
      // Keep moving while it fades out, then stop drawing altogether.
      fadeTimer = window.setTimeout(() => window.cancelAnimationFrame(frame), 2000);
    };

    const start = () => {
      window.clearTimeout(fadeTimer);
      window.cancelAnimationFrame(frame);
      const width = window.innerWidth;
      const height = window.innerHeight;
      const scale = 1;
      canvas.width = width * scale;
      canvas.height = height * scale;
      context.setTransform(scale, 0, 0, scale, 0, 0);

      // The wind comes from either side.
      const direction = Math.random() < 0.5 ? 1 : -1;
      const flakes = Array.from({ length: flakeCount }, () => ({
        x: random(0, width),
        y: random(0, height),
        radius: random(0.8, 2.2),
        wind: random(24, 55),
        fall: random(8, 20),
        phase: random(0, Math.PI * 2),
        opacity: random(0.15, 0.4),
      }));
      let previousTime = 0;

      const draw = (time: number) => {
        frame = window.requestAnimationFrame(draw);
        if (previousTime && time - previousTime < 30) return;
        const elapsed = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
        previousTime = time;
        context.clearRect(0, 0, width, height);
        context.fillStyle = '#ffffff';

        for (const flake of flakes) {
          flake.x = (flake.x + direction * flake.wind * elapsed + width) % width;
          flake.y = (flake.y + (flake.fall + Math.sin(time / 1400 + flake.phase) * 8) * elapsed + height) % height;
          context.globalAlpha = flake.opacity;
          context.beginPath();
          context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          context.fill();
        }
      };

      frame = window.requestAnimationFrame(draw);
      canvas.style.opacity = '1';
      gustTimer = window.setTimeout(stop, gustMs);
    };

    const readSection = () => {
      const section = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)?.closest('section') ?? null;
      // Heroes have their own snow.
      if (!section || section.matches('.hero, .page-hero')) return;
      if (!picked.has(section)) picked.set(section, Math.random() < chanceForSection);
      if (!picked.get(section) || played.has(section)) return;
      played.add(section);
      current = section;
      start();
    };

    const handleScroll = () => {
      window.clearTimeout(settleTimer);
      if (current) {
        const { top, bottom } = current.getBoundingClientRect();
        if (bottom < window.innerHeight * 0.3 || top > window.innerHeight * 0.7) {
          current = null;
          stop();
        }
      }
      settleTimer = window.setTimeout(readSection, settleMs);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.clearTimeout(settleTimer);
      window.clearTimeout(gustTimer);
      window.clearTimeout(fadeTimer);
      window.cancelAnimationFrame(frame);
      canvas.style.opacity = '0';
    };
  }, [isFestive, pathname]);

  if (!isFestive) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[35] h-full w-full opacity-0 transition-opacity duration-[2000ms]"
      aria-hidden="true"
    />
  );
};
