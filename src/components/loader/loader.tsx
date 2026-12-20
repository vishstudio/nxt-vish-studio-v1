'use client';
import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { BrandWatermark } from '../brand-watermark/brand-watermark';
import { useTinaSettings } from '../../hooks/useTinaVisualEditing';
import { LogoText } from '../logo-text/logo-text';
import { PaperTrees } from '../paper-trees/paper-trees';
import { Snow, useFestiveSeason } from '../hero-festive/hero-festive';

export const Loader = ({ onLoadingComplete }: { onLoadingComplete: () => void }) => {
  const { data: { loaderMotto } } = useTinaSettings();
  const hasCompleted = useRef(false);
  const isFestive = useFestiveSeason();

  useEffect(() => {
    const completeLoading = () => {
      if (hasCompleted.current) return;
      hasCompleted.current = true;
      onLoadingComplete();
    };

    const animationTimer = window.setTimeout(completeLoading, 2300);
    const fallbackTimer = window.setTimeout(completeLoading, 3600);

    return () => {
      window.clearTimeout(animationTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [onLoadingComplete]);

  return (
    <motion.div
      className="loader fixed inset-0 z-[9999] flex cursor-wait items-center justify-center overflow-hidden bg-black px-6 text-white"
      exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
    >
      <BrandWatermark isVisible animateOnReveal={false} className="opacity-[0.03]" />
      {isFestive && (
        <>
          <Snow className="pointer-events-none" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-[url(/uploads/assets/img/promo/garland-bulbs.svg)] bg-[length:100%_auto] bg-repeat-x md:h-14 md:bg-[length:50%_auto] lg:bg-[length:33.4%_auto]"
          />
          <PaperTrees className="absolute bottom-0 left-1/2 h-[120px] w-[240px] -translate-x-1/2 md:h-[170px] md:w-[340px]" />
        </>
      )}

      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <LogoText logoClassName="w-[15rem] md:w-[25vw]" />
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className={`absolute left-1/2 z-10 w-max max-w-[calc(100%-3rem)] -translate-x-1/2 text-center font-sans text-xs tracking-wide text-vish-gray sm:text-sm ${isFestive ? "bottom-36 md:bottom-52" : "bottom-8 sm:bottom-10 md:bottom-12"}`}
      >
        {loaderMotto}
      </motion.div>
    </motion.div>
  );
};
