'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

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
const swagWidth = 180;
const swagBulbs = Array.from({ length: 8 }, (_, index) => {
  const t = (index + 0.5) / 8;

  // Points along the drooping wire.
  return { x: swagWidth * t, y: 2 + 56 * t * (1 - t), color: bulbColors[index % bulbColors.length] };
});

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
      // Soft dots look the same at 1x, with far fewer pixels to repaint.
      const scale = 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * scale;
      canvas.height = height * scale;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.min(Math.round(width / 12), 110);
      flakes = Array.from({ length: count }, () => createFlake(width, height));
    };

    const draw = (time: number) => {
      frame = window.requestAnimationFrame(draw);
      // About 30 frames a second is enough for slow flakes and halves the work.
      if (previousTime && time - previousTime < 30) return;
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
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Only animate while the hero is on screen.
    const visibilityObserver = new IntersectionObserver((entries) => {
      window.cancelAnimationFrame(frame);
      previousTime = 0;
      if (entries[entries.length - 1].isIntersecting) frame = window.requestAnimationFrame(draw);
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

export const FestiveLights = () => {
  // Two copies can be on screen at once (loader and banner), so each needs its own pattern.
  const id = useId().replace(/:/g, '');

  // Alternate bulbs live on two layers. Fading a whole layer is done by the graphics card,
  // whereas animating bulbs inside an SVG pattern repaints the entire string every frame.
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-9" aria-hidden="true">
      {[0, 1].map((layer) => (
        <svg key={layer} className="festive-bulbs absolute inset-0 h-full w-full" style={{ animationDelay: `${layer * -1.4}s` }}>
          <defs>
            <pattern id={`festive-lights-${id}-${layer}`} x="50%" width={swagWidth} height="36" patternUnits="userSpaceOnUse">
              {swagBulbs
                .filter((_, index) => index % 2 === layer)
                .map((bulb) => (
                  <g key={bulb.x}>
                    <ellipse cx={bulb.x} cy={bulb.y + 6} rx="7" ry="9" fill={bulb.color} opacity="0.2" />
                    <rect x={bulb.x - 1.5} y={bulb.y} width="3" height="3" fill="#8a8a8a" />
                    <ellipse cx={bulb.x} cy={bulb.y + 7} rx="3.5" ry="5" fill={bulb.color} />
                  </g>
                ))}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#festive-lights-${id}-${layer})`} />
        </svg>
      ))}
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id={`festive-wire-${id}`} x="50%" width={swagWidth} height="36" patternUnits="userSpaceOnUse">
            <path d={`M0 2Q${swagWidth / 2} 30 ${swagWidth} 2`} fill="none" stroke="#ffffff" strokeOpacity="0.3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#festive-wire-${id})`} />
      </svg>
    </div>
  );
};

/**
 * Snow from the very top of the page to near the bottom of its hero, where it fades out.
 * One layer for the whole site, so it also covers the navbar area and the promo banner.
 */
export const HeroFestive = () => {
  const isFestive = useFestiveSeason();
  const pathname = usePathname();
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!isFestive) return undefined;

    const measure = () => {
      const hero = document.querySelector('.hero, .page-hero');
      // Pages without a hero get snow over most of the first screen.
      setHeight(Math.round(hero ? hero.getBoundingClientRect().bottom + window.scrollY : window.innerHeight * 0.8));
    };
    // The body resizes when a page, its banner or its images arrive.
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();

    return () => observer.disconnect();
  }, [isFestive, pathname]);

  if (!isFestive || !height) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 overflow-hidden" style={{ height }} aria-hidden="true">
      <Snow className="[mask-image:linear-gradient(to_bottom,black_80%,transparent)]" />
    </div>
  );
};
