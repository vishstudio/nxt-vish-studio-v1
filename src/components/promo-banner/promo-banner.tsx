'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useTinaHome } from '../../hooks/useTinaVisualEditing';
import { trackButtonClick } from '../../lib/analytics';
import { ContactPanel } from '../contact-panel/contact-panel';
import { PromoChoice } from './promo-choice';
import { Button } from '../ui/button/button';
import { PaperTrees } from '../paper-trees/paper-trees';
import { useFestiveSeason } from '../hero-festive/hero-festive';

const pad = (value: number) => String(value).padStart(2, '0');

export const PromoBanner = () => {
  const { data: content, tinaField } = useTinaHome();
  const promo = content.promoBanner;
  const isFestive = useFestiveSeason();
  // Only the trees the screen needs are built; hidden copies would still cost painting time.
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  const bannerRef = useRef<HTMLElement>(null);
  // null until mounted, so the built page and the first browser render match.
  const [now, setNow] = useState<number | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  // Which dialog is open: the "message or call" choice, or the message form.
  const [dialog, setDialog] = useState<'choice' | 'message' | null>(null);
  const closeDialog = useCallback(() => setDialog(null), []);
  // True once the banner has scrolled away and the slim bar takes over.
  const [isCompact, setIsCompact] = useState(false);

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
    // Changing a variable on the root restyles the whole page, so only write real changes.
    const written = new Map<string, string>();
    const write = (name: string, value: string) => {
      if (written.get(name) === value) return;
      written.set(name, value);
      root.style.setProperty(name, value);
    };
    const sync = () => {
      write('--promo-height', `${banner.offsetHeight}px`);
      const { bottom } = banner.getBoundingClientRect();
      const hasScrolledAway = bottom <= 0;
      setIsCompact(hasScrolledAway);
      // Keep the navbar clear of the slim bar.
      write('--promo-offset', `${hasScrolledAway ? 24 : Math.round(bottom)}px`);
    };
    const resizeObserver = new ResizeObserver(sync);
    resizeObserver.observe(banner);
    sync();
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

  const timeLeft =
    secondsLeft === null
      ? ''
      : countdown.map((unit) => `${pad(unit.value ?? 0)}${unit.label.charAt(0)}`).join(' ');
  const claim = () => {
    trackButtonClick('promo_claim', 'promo');
    setDialog('choice');
  };
  const claimMessage = (promo.message || 'Hi, I would like to claim your offer with the code {code}.').replace('{code}', promo.code);
  // Any "20%" or "20% off" in the headline is picked out in yellow.
  const headline = (promo.headline ?? '').split(/(\d+%(?:\s+off)?)/i).map((part, index) => (
    <span key={index} className={index % 2 ? 'text-vish-accent' : undefined}>
      {part}
    </span>
  ));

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
    <>
    <aside ref={bannerRef} aria-label={promo.eyebrow || 'Promotion'} className="bg-black px-3 pt-3 md:px-6">
      <div
        data-tina-field={tinaField('promoBanner')}
        className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[15px] border border-white/15 bg-[radial-gradient(120%_160%_at_80%_0%,#a3162a_0%,#6b0b19_55%,#4a0711_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_50px_-20px_rgba(163,22,42,0.6)] px-4 pb-4 pt-10 text-white md:px-10 md:pt-12 lg:pt-12 lg:pb-5 lg:pt-10 lg:rounded-[18px]"
      >
        {/* Sheen across the top-left, so the red reads as glass. */}
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0.03)_30%,transparent_48%)]"
          aria-hidden="true"
        />
        {isFestive && (
          <>
            {/* Bulbs along the top edge, and layered paper trees that change colour. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 bg-[url(/uploads/assets/img/promo/garland-bulbs.svg)] h-10 bg-[length:auto_100%] bg-[position:center_top] bg-repeat-x md:h-12 lg:h-14"
            />
            {isDesktop ? (
              <PaperTrees className="absolute bottom-0 right-0 h-full w-[250px]" />
            ) : (
              <>
                {/* Phones and tablets: one tree cut by each edge, so the banner stays short. */}
                <PaperTrees className="absolute -left-[104px] bottom-0 h-[100px] w-[200px]" />
                <PaperTrees className="absolute -right-[104px] bottom-0 h-[100px] w-[200px] -scale-x-100" />
              </>
            )}
          </>
        )}

        <div className={`relative grid justify-items-center gap-3 text-center lg:grid-cols-[1fr_auto] lg:justify-items-start lg:gap-x-8 lg:gap-y-4 lg:text-left ${isFestive ? "lg:pr-[230px]" : ""}`}>
          <div className="lg:col-start-1 lg:row-start-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.3em] text-[#e8c27a]">{promo.eyebrow}</p>
            <p className="mt-2 font-display text-[1.75rem] font-medium leading-none tracking-tight md:text-4xl">
              {headline}
            </p>
          </div>

          {hasCountdown && (
            <div className="flex divide-x divide-white/15 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" role="timer" aria-live="off">
              {countdown.map((unit) => (
                <div key={unit.label} className="w-16 text-center md:w-20 lg:w-20 xl:w-28">
                  <span className="block font-display text-2xl font-medium leading-none tabular-nums md:text-4xl lg:text-5xl xl:text-6xl">
                    {unit.value === null ? '--' : pad(unit.value)}
                  </span>
                  <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 lg:text-xs">{unit.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex w-full items-stretch justify-center gap-2 px-9 sm:w-auto sm:gap-3 sm:px-0 lg:col-start-1 lg:row-start-2 lg:justify-self-start lg:px-0">
            {promo.ctaLabel && (
              <div className="flex-1 rounded-full shadow-[0_0_28px_rgba(255,214,0,0.22)] sm:flex-none">
                <Button
                  variant="cta"
                  size="md"
                  type="button"
                  onClick={claim}
                  icon={<ArrowUpRight className="h-4 w-4" />}
                  iconPosition="right"
                  className="w-full px-4 py-3.5 font-mono sm:px-6 sm:py-4 text-xs font-semibold uppercase tracking-widest sm:w-auto"
                >
                  {promo.ctaLabel}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>

    {isCompact && (
      <aside
        aria-label={`${promo.eyebrow || 'Promotion'} summary`}
        className="promo-bar fixed inset-x-0 top-0 z-[45] h-10 overflow-hidden border-b border-white/15 bg-[rgba(107,11,25,0.92)] text-white shadow-[0_10px_30px_-16px_rgba(163,22,42,0.9)] backdrop-blur-md"
      >
        {/* Phones: one scrolling line that is itself the link. It stops while touched or focused. */}
        <button type="button" onClick={claim} aria-haspopup="dialog" className="promo-marquee flex h-full w-max items-center whitespace-nowrap text-xs md:hidden">
          {[0, 1].map((copy) => (
            <span key={copy} aria-hidden={copy === 1 || undefined} className="flex items-center gap-3 pr-10">
              <span className="font-semibold">{headline}</span>
              {timeLeft && <span className="tabular-nums text-white/70">{timeLeft}</span>}
              {promo.code && <span className="font-mono tracking-widest text-vish-accent">{promo.code}</span>}
              {promo.ctaLabel && <span className="underline underline-offset-4">{promo.ctaLabel}</span>}
            </span>
          ))}
        </button>

        <div className="hidden h-full items-center justify-center gap-6 px-6 md:flex">
          <p className="font-display text-sm font-medium">{headline}</p>
          {timeLeft && <span className="font-mono text-xs tabular-nums text-white/70">{timeLeft}</span>}
          {promo.code && (
            <button type="button" onClick={copyCode} aria-label={`Copy code ${promo.code}`} className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-widest">
              {isCopied ? 'Copied' : promo.code}
              <Copy className="h-3.5 w-3.5 text-vish-accent" aria-hidden="true" />
            </button>
          )}
          {promo.ctaLabel && (
            <button type="button" onClick={claim} aria-haspopup="dialog" className="rounded-full bg-vish-accent px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-black">
              {promo.ctaLabel}
            </button>
          )}
        </div>
      </aside>
    )}

    {dialog === 'choice' && (
      <PromoChoice heading={promo.headline} phone={promo.salesPhone ?? ''} onMessage={() => setDialog('message')} onClose={closeDialog} />
    )}
    <ContactPanel festive isOpen={dialog === 'message'} onClose={closeDialog} initialMessage={claimMessage} />
    </>
  );
};
