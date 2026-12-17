'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight, CalendarCheck } from 'lucide-react';
import { HeroGallery } from '../hero-gallery/hero-gallery';
import { useTinaHome } from '../../hooks/useTinaVisualEditing';
import { BrandWatermark } from '../brand-watermark/brand-watermark';
import { Button } from '../ui/button/button';
import { PROJECT_INQUIRY_HREF, PROJECT_INQUIRY_ACTION, PROJECT_INQUIRY_ARIA_LABEL } from '../../lib/conversion';
import { APP_READY_EVENT, HERO_REVEALED_EVENT } from '../../lib/site-events';

const revealEase = [0.16, 1, 0.3, 1] as const;

const headlineVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.16,
      delayChildren: 0.15,
    },
  },
};

const headlineLineVariants = {
  hidden: { opacity: 0, y: 42, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.85, ease: revealEase },
  },
};

const completedPhraseHoldMs = 5000;

// How far each hero layer lags behind the page over the first `parallaxScroll` pixels.
// Upper layers lag more, by little enough that they never run into the one below.
const parallaxScroll = 700;
const parallaxShift = { headline: 140, gallery: 90, copy: 40 };

function splitTypingPhrase(text: string) {
  const hasPeriod = text.endsWith('.');
  const textWithoutPeriod = (hasPeriod ? text.slice(0, -1) : text).trimEnd();

  return {
    text: textWithoutPeriod,
    hasPeriod,
  };
}

export const Hero = () => {
  const { data: content, tinaField, rawHomePage } = useTinaHome();
  const pathname = usePathname();
  const hasDispatchedHeroReveal = useRef(false);
  const [isHeroRevealed, setIsHeroRevealed] = useState(pathname !== '/');
  const typingPhrases = content.heroTypingPhrases.length > 0 ? content.heroTypingPhrases : [''];
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [characterIndex, setCharacterIndex] = useState(typingPhrases[0].length);
  const [isDeleting, setIsDeleting] = useState(false);
  const currentPhrase = typingPhrases[phraseIndex % typingPhrases.length];
  const typedTitle = currentPhrase.slice(0, characterIndex);
  const { text: typedTitleText, hasPeriod: typedTitleHasPeriod } = splitTypingPhrase(typedTitle);

  useEffect(() => {
    if (pathname !== '/') {
      setIsHeroRevealed(true);
      return undefined;
    }

    setIsHeroRevealed(false);
    hasDispatchedHeroReveal.current = false;

    const handleAppReady = () => {
      setIsHeroRevealed(true);
    };

    const revealFallbackTimer = window.setTimeout(handleAppReady, 4200);

    window.addEventListener(APP_READY_EVENT, handleAppReady);
    return () => {
      window.clearTimeout(revealFallbackTimer);
      window.removeEventListener(APP_READY_EVENT, handleAppReady);
    };
  }, [pathname]);

  useEffect(() => {
    if (!isHeroRevealed) return undefined;

    const isFullPhrase = characterIndex >= currentPhrase.length;
    const isAtTypingFloor = characterIndex <= 0;
    const typingDelay = isDeleting ? 36 : 72;
    const nextDelay = isFullPhrase && !isDeleting ? completedPhraseHoldMs : typingDelay;

    const typingTimer = window.setTimeout(() => {
      if (isFullPhrase && !isDeleting) {
        setIsDeleting(true);
        return;
      }

      if (isAtTypingFloor && isDeleting) {
        const nextPhraseIndex = (phraseIndex + 1) % typingPhrases.length;
        setPhraseIndex(nextPhraseIndex);
        setIsDeleting(false);
        setCharacterIndex(0);
        return;
      }

      setCharacterIndex((currentIndex) => currentIndex + (isDeleting ? -1 : 1));
    }, nextDelay);

    return () => window.clearTimeout(typingTimer);
  }, [characterIndex, currentPhrase, isDeleting, isHeroRevealed, phraseIndex, typingPhrases.length]);

  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, (value) =>
    shouldReduceMotion ? 0 : Math.min(Math.max(value / parallaxScroll, 0), 1),
  );
  const headlineY = useTransform(progress, (value) => value * parallaxShift.headline);
  const galleryY = useTransform(progress, (value) => value * parallaxShift.gallery);
  const copyY = useTransform(progress, (value) => value * parallaxShift.copy);

  const handleHeroRevealComplete = () => {
    if (!isHeroRevealed) return;
    if (hasDispatchedHeroReveal.current) return;

    hasDispatchedHeroReveal.current = true;
    window.dispatchEvent(new Event(HERO_REVEALED_EVENT));
  };

  const reveal = (delay: number) => ({
    initial: { opacity: 0, y: 18, filter: 'blur(8px)' },
    animate: isHeroRevealed
      ? { opacity: 1, y: 0, filter: 'blur(0px)' }
      : { opacity: 0, y: 18, filter: 'blur(8px)' },
    transition: { duration: 0.75, delay, ease: revealEase },
  });

  return (
    <section className="hero relative mt-14 flex flex-col justify-center overflow-hidden bg-black pb-12 pt-24 text-center lg:pb-8 lg:pt-[clamp(5rem,14svh,8rem)] lg:min-h-[calc(100svh-3.5rem-var(--promo-height,0px))]">
      {/* A fixed layer clipped to the hero: the V stays put while the hero scrolls over it. */}
      <div className="pointer-events-none absolute inset-0 [clip-path:inset(0)]" aria-hidden="true">
        <div className="fixed inset-x-0 bottom-0 top-14">
          <BrandWatermark isVisible animateOnReveal={false} className="opacity-[0.03]" />
        </div>
      </div>

      <motion.div style={{ y: headlineY }} className="relative z-10 px-6 md:px-12">
        <motion.h1
          variants={headlineVariants}
          initial="hidden"
          animate={isHeroRevealed ? 'visible' : 'hidden'}
          className="mx-auto min-h-[2.2em] font-display text-[clamp(2rem,10vw,2.75rem)] font-medium leading-[0.98] tracking-tight text-white md:text-6xl xl:text-[4.5rem]"
        >
          <span className="block overflow-hidden pb-1">
            <motion.span
              variants={headlineLineVariants}
              className="inline-block will-change-transform"
              data-tina-field={tinaField('heroTypingPrefix')}
            >
              {content.heroTypingPrefix}
            </motion.span>
          </span>
          {' '}
          <span className="block overflow-hidden pb-1 text-vish-gray">
            <motion.span
              variants={headlineLineVariants}
              className="inline-block will-change-transform"
              data-tina-field={tinaField('heroTypingPhrases')}
            >
              <span>{typedTitleText || '\u00a0'}</span>
              <span className="text-vish-accent">{typedTitleHasPeriod ? '.' : ''}</span>
              <span className="ml-1 inline-block h-[0.8em] w-[0.08em] translate-y-[0.08em] bg-vish-accent" aria-hidden="true" />
            </motion.span>
          </span>
        </motion.h1>
      </motion.div>

      <motion.div style={{ y: galleryY }} className="relative z-10 mt-8">
        <motion.div {...reveal(0.45)}>
          <HeroGallery
            items={content.heroGallery}
            tinaField={tinaField('heroGallery')}
            itemTinaFields={content.heroGallery.map((_, index) => tinaField(rawHomePage?.heroGallery?.[index], 'image'))}
          />
        </motion.div>
      </motion.div>

      <motion.div style={{ y: copyY }} className="relative z-10 mt-6">
        <motion.div
          {...reveal(0.75)}
          onAnimationComplete={handleHeroRevealComplete}
          className="flex flex-col items-center px-6 md:px-12"
        >
          <p
            className="max-w-2xl font-sans text-base leading-relaxed text-gray-400 md:text-lg"
            data-tina-field={tinaField('heroDescription')}
          >
            {content.heroDescription}
          </p>

          <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <div className="rounded-full shadow-[0_0_28px_rgba(255,214,0,0.22)]">
              <Button
                variant="cta"
                size="md"
                href={PROJECT_INQUIRY_HREF}
                icon={<CalendarCheck className="h-4 w-4" />}
                iconPosition="right"
                ariaLabel={PROJECT_INQUIRY_ARIA_LABEL}
                dataConversionAction={PROJECT_INQUIRY_ACTION}
                className="w-full px-6 py-4 font-mono text-xs font-semibold uppercase tracking-widest sm:w-auto"
                tinaField={tinaField('heroPrimaryCtaLabel')}
              >
                {content.heroPrimaryCtaLabel}
              </Button>
            </div>
            <Button
              variant="outline"
              size="md"
              href="/projects"
              icon={<ArrowUpRight className="h-4 w-4" />}
              iconPosition="right"
              ariaLabel="View selected VISH Studio projects"
              className="w-full px-6 py-4 font-mono text-xs font-semibold uppercase tracking-widest sm:w-auto"
              tinaField={tinaField('heroSecondaryCtaLabel')}
            >
              {content.heroSecondaryCtaLabel}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};
