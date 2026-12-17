'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { CarouselProgress } from '../../carousel-progress/CarouselProgress';

interface SnapCarouselProps {
  /** `li` elements. */
  children: ReactNode;
  /** Names each slide for its dot button. */
  labels: string[];
  /** Swipe on phones only; a two-column grid from the `sm` breakpoint up. */
  phonesOnly?: boolean;
  /** Extra grid classes for `phonesOnly`, e.g. more columns on wider screens. */
  className?: string;
  /** Advances by itself on phones while on screen. */
  autoScroll?: boolean;
}

const autoScrollDelay = 4000;

/** A native scroll-snap row with the shared progress control. It only moves by itself with `autoScroll`. */
export const SnapCarousel = ({ children, labels, phonesOnly, className = '', autoScroll }: SnapCarouselProps) => {
  const listRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const count = Children.count(children);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;

    const observer = new ResizeObserver(() => setHasOverflow(list.scrollWidth > list.clientWidth + 2));
    observer.observe(list);
    return () => observer.disconnect();
  }, [count]);

  useEffect(() => {
    const list = listRef.current;
    if (!autoScroll || !list) return undefined;

    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(list);
    return () => observer.disconnect();
  }, [autoScroll]);

  // Restarts on every slide change, so a manual swipe gets a full pause too.
  useEffect(() => {
    if (!autoScroll || !isVisible || isHeld || !hasOverflow) return undefined;
    if (!window.matchMedia('(max-width: 639px)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const timer = window.setTimeout(() => {
      const next = (activeIndex + 1) % count;
      listRef.current?.scrollTo({ left: getCardOffset(next), behavior: 'smooth' });
    }, autoScrollDelay);
    return () => window.clearTimeout(timer);
  }, [autoScroll, isVisible, isHeld, hasOverflow, activeIndex, count]);

  const getCardOffset = (index: number) => {
    const list = listRef.current;
    const card = list?.children[index] as HTMLElement | undefined;
    return card && list ? card.offsetLeft - (list.children[0] as HTMLElement).offsetLeft : 0;
  };

  const handleScroll = () => {
    const list = listRef.current;
    if (!list) return;
    const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
    const distances = labels.map((_, index) => Math.abs(getCardOffset(index) - list.scrollLeft));
    setActiveIndex(atEnd ? count - 1 : distances.indexOf(Math.min(...distances)));
  };

  const goTo = (index: number) => {
    const next = Math.max(0, Math.min(count - 1, index));
    listRef.current?.scrollTo({ left: getCardOffset(next), behavior: 'smooth' });
  };

  return (
    <div className="snap-carousel">
      <ul
        ref={listRef}
        onScroll={handleScroll}
        onTouchStart={() => setIsHeld(true)}
        onTouchEnd={() => setIsHeld(false)}
        onTouchCancel={() => setIsHeld(false)}
        onFocus={() => setIsHeld(true)}
        onBlur={() => setIsHeld(false)}
        className={`relative -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 [scrollbar-width:none] [&>li]:w-[85%] [&>li]:shrink-0 [&>li]:snap-start [&::-webkit-scrollbar]:hidden ${
          phonesOnly
            ? 'sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:[&>li]:w-auto'
            : 'md:mx-0 md:scroll-px-0 md:gap-6 md:px-0 sm:[&>li]:w-[45%] lg:[&>li]:w-[31%]'
        } ${className}`}
      >
        {children}
      </ul>
      {hasOverflow && (
        <CarouselProgress count={count} activeIndex={activeIndex} onSelect={goTo} getLabel={(index) => `Show ${labels[index]}`} className="mt-6" />
      )}
    </div>
  );
};
