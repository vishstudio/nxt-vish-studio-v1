'use client';
import { useEffect, useRef, useState } from 'react';
import { useTinaHome } from '../../hooks/useTinaVisualEditing';
import { PROJECT_INQUIRY_HREF } from '../../lib/conversion';
import { FestiveLights, useFestiveSeason } from '../hero-festive/hero-festive';

const pad = (value: number) => String(value).padStart(2, '0');

export const PromoBanner = () => {
  const { data: content, tinaField } = useTinaHome();
  const promo = content.promoBanner;
  const isFestive = useFestiveSeason();
  const bannerRef = useRef<HTMLElement>(null);
  // null until mounted, so the built page and the first browser render match.
  const [now, setNow] = useState<number | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const endsAt = promo?.endsAt ? Date.parse(promo.endsAt) : NaN;
  const hasCountdown = Number.isFinite(endsAt);
  const isVisible = Boolean(promo?.enabled) && !(hasCountdown && now !== null && now >= endsAt);

  // The fixed navbar sits under the banner, then moves up as the banner scrolls away.
  useEffect(() => {
    const banner = bannerRef.current;
    if (!isVisible || !banner) return undefined;

    const root = document.documentElement;
    const sync = () => {
      root.style.setProperty('--promo-height', `${banner.offsetHeight}px`);
      root.style.setProperty('--promo-offset', `${Math.max(banner.getBoundingClientRect().bottom, 0)}px`);
    };
    const resizeObserver = new ResizeObserver(sync);
    resizeObserver.observe(banner);
    window.addEventListener('scroll', sync, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', sync);
      root.style.removeProperty('--promo-height');
      root.style.removeProperty('--promo-offset');
    };
  }, [isVisible]);

  if (!promo || !isVisible) return null;

  const secondsLeft = hasCountdown && now !== null ? Math.max(Math.floor((endsAt - now) / 1000), 0) : null;
  const days = secondsLeft === null ? 0 : Math.floor(secondsLeft / 86400);
  const countdown = [
    ...(days > 0 ? [{ label: 'days', value: days }] : []),
    { label: 'hours', value: secondsLeft === null ? null : Math.floor(secondsLeft / 3600) % 24 },
    { label: 'min', value: secondsLeft === null ? null : Math.floor(secondsLeft / 60) % 60 },
    { label: 'sec', value: secondsLeft === null ? null : secondsLeft % 60 },
  ];

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 1800);
    } catch {
      // Clipboard can be blocked; the code stays readable on screen.
    }
  };

  return (
    <aside
      ref={bannerRef}
      aria-label={promo.eyebrow || 'Promotion'}
      data-tina-field={tinaField('promoBanner')}
      className="relative overflow-hidden bg-[radial-gradient(120%_160%_at_100%_0%,#2a7a52_0%,#10452e_40%,#07281b_100%)] px-6 pb-5 pt-9 text-white md:px-12"
    >
      {isFestive && <FestiveLights />}
      <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-4 text-center lg:flex-row lg:justify-center lg:gap-16 lg:text-left">
        <div>
          <p className="font-sans text-sm text-white/80">{promo.eyebrow}</p>
          <p className="font-display text-2xl font-medium leading-tight tracking-tight md:text-4xl">{promo.headline}</p>
        </div>

        {hasCountdown && (
          <div className="flex gap-2" role="timer" aria-live="off">
            {countdown.map((unit) => (
              <div key={unit.label} className="w-16 rounded-xl border border-white/20 bg-white/10 py-2 text-center md:w-[4.5rem]">
                <span className="block font-display text-2xl font-medium leading-none tabular-nums">
                  {unit.value === null ? '--' : pad(unit.value)}
                </span>
                <span className="mt-1 block font-sans text-[11px] text-white/70">{unit.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3">
          {promo.code && (
            <button
              type="button"
              onClick={copyCode}
              aria-label={`Copy code ${promo.code}`}
              className="rounded-full border border-dashed border-white/40 px-5 py-3 font-mono text-sm tracking-wider transition-colors hover:bg-white/10"
            >
              {isCopied ? 'Copied' : promo.code}
            </button>
          )}
          {promo.ctaLabel && (
            <a
              href={promo.ctaHref || PROJECT_INQUIRY_HREF}
              className="rounded-full bg-white px-6 py-3 font-sans text-sm font-semibold text-[#07281b] transition-transform hover:scale-105"
            >
              {promo.ctaLabel}
            </a>
          )}
        </div>
      </div>
    </aside>
  );
};
