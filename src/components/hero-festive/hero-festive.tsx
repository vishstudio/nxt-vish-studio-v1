'use client';
import { useEffect, useRef, useState } from 'react';

// Christmas decorations. They switch themselves on from 1 December to 1 January
// (visitor's clock), so nothing has to be removed after the holidays.
const isFestiveSeason = (date: Date) => date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() === 1);

// Decided after mount: the static export is built once but visited all year.
export const useFestiveSeason = () => {
  const [isActive, setIsActive] = useState(false);
  useEffect(() => setIsActive(isFestiveSeason(new Date())), []);
  return isActive;
};

const bulbColors = ['#ff5a4d', '#ffd600', '#3ecf8e', '#ffffff'];
const bulbCount = 36;

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  sway: number;
  phase: number;
  opacity: number;
  isCrystal: boolean;
}

const random = (min: number, max: number) => min + Math.random() * (max - min);

function createFlake(width: number, height: number): Flake {
  const isCrystal = Math.random() < 0.18;

  return {
    x: random(0, width),
    y: random(0, height),
    radius: isCrystal ? random(5, 8) : random(1, 2.6),
    speed: random(14, 34),
    sway: random(6, 22),
    phase: random(0, Math.PI * 2),
    opacity: random(0.3, 0.85),
    isCrystal,
  };
}

export const Snow = ({ className = '' }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let previousTime = 0;

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * scale;
      canvas.height = height * scale;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.min(Math.round(width / 12), 110);
      flakes = Array.from({ length: count }, () => createFlake(width, height));
    };

    const draw = (time: number) => {
      const elapsed = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      context.clearRect(0, 0, width, height);
      context.fillStyle = '#ffffff';
      context.textAlign = 'center';

      for (const flake of flakes) {
        flake.y += flake.speed * elapsed;
        if (flake.y > height + flake.radius) {
          flake.y = -flake.radius;
          flake.x = random(0, width);
        }
        const x = flake.x + Math.sin(time / 1800 + flake.phase) * flake.sway;
        context.globalAlpha = flake.opacity;

        if (flake.isCrystal) {
          context.font = `${flake.radius * 2}px sans-serif`;
          context.fillText('❄︎', x, flake.y);
        } else {
          context.beginPath();
          context.arc(x, flake.y, flake.radius, 0, Math.PI * 2);
          context.fill();
        }
      }

      frame = window.requestAnimationFrame(draw);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Only animate while the hero is on screen.
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      window.cancelAnimationFrame(frame);
      previousTime = 0;
      if (entry.isIntersecting) frame = window.requestAnimationFrame(draw);
    });
    visibilityObserver.observe(canvas);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  );
};

export const FestiveLights = () => (
  <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between border-t border-white/15 px-2" aria-hidden="true">
    {Array.from({ length: bulbCount }, (_, index) => {
      const color = bulbColors[index % bulbColors.length];

      return (
        <span
          key={index}
          // Every other bulb is dropped on narrow screens so they keep their spacing.
          className={`festive-bulb h-2.5 w-[7px] rounded-full ${index % 2 ? 'mt-1.5' : 'mt-0.5'} ${index >= 16 ? 'max-sm:hidden' : ''}`}
          style={{ backgroundColor: color, color, animationDelay: `${(index % 5) * -0.55}s` }}
        />
      );
    })}
  </div>
);

export const HeroFestive = () => {
  const isFestive = useFestiveSeason();
  if (!isFestive) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
      <Snow className="[mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />
    </div>
  );
};
