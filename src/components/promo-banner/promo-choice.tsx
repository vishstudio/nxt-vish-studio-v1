'use client';

import { useEffect, useId, useRef } from 'react';
import { ArrowRight, MessageSquare, Phone, X } from 'lucide-react';
import { trackButtonClick } from '../../lib/analytics';
import { Button } from '../ui/button/button';
import { useScrollLock } from '../../hooks/useScrollLock';

interface PromoChoiceProps {
  heading: string;
  phone: string;
  onMessage: () => void;
  onClose: () => void;
}

const optionClassName =
  'flex w-full items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.07] p-4 text-left transition-colors hover:border-vish-accent focus-visible:outline-2 focus-visible:outline-vish-accent';
const iconClassName = 'flex size-11 shrink-0 items-center justify-center rounded-full bg-vish-accent text-black';

/** Asks how the visitor wants to claim the offer: write to us, or ring sales. */
export const PromoChoice = ({ heading, phone, onMessage, onClose }: PromoChoiceProps) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useScrollLock(true);
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    dialogRef.current?.querySelector<HTMLElement>('[data-first]')?.focus();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm md:items-center" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        // The same red glass and garland as the promo banner.
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[radial-gradient(120%_160%_at_80%_0%,#a3162a_0%,#6b0b19_55%,#4a0711_100%)] p-6 pt-12 text-[#fbeedc] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_50px_-20px_rgba(163,22,42,0.6)] backdrop-blur-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0.03)_30%,transparent_48%)]"
          aria-hidden="true"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 bg-[url(/uploads/assets/img/promo/garland-bulbs.svg)] aspect-[1200/170] bg-[length:100%_auto] bg-repeat-x" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          ariaLabel="Close"
          className="absolute right-4 top-4 border border-white/10 bg-white/[0.04] text-white/60"
        >
          <X className="size-4" />
        </Button>
        <h2 id={titleId} className="relative pr-12 font-display text-2xl leading-tight">
          {/* Only the discount itself ("20%" or "20% off") is picked out. */}
          {heading.split(/(\d+%(?:\s+off)?)/i).map((part, index) =>
            index % 2 ? (
              <span key={index} className="text-[2.125rem] font-bold text-vish-accent">
                {part}
              </span>
            ) : (
              part
            ),
          )}
          <span className="text-vish-accent">.</span>
        </h2>
        <p className="relative mt-2 font-sans text-sm text-white/70">How would you like to claim it?</p>

        <div className="relative mt-5 space-y-3">
          <button type="button" data-first onClick={onMessage} className={optionClassName}>
            <span className={iconClassName}>
              <MessageSquare className="size-5" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block font-sans font-semibold">Send us a message</span>
              <span className="block font-sans text-sm text-white/70">Your promo code is already filled in</span>
            </span>
            <ArrowRight className="size-4 text-white/50" aria-hidden="true" />
          </button>
          {phone && (
            <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} onClick={() => trackButtonClick('promo_call_sales', 'promo')} className={optionClassName}>
              <span className={iconClassName}>
                <Phone className="size-5" aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block font-sans font-semibold">Call our sales agent</span>
                <span className="block font-sans text-sm tabular-nums text-white/70">{phone}</span>
              </span>
              <ArrowRight className="size-4 text-white/50" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
