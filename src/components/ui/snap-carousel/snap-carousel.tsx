'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { CarouselProgress } from '../../carousel-progress/CarouselProgress';
import { Button } from '../button/button';

interface SnapCarouselProps {
  /** `li` elements. */
  children: ReactNode;
  /** Names each slide for its dot button. */
  labels: string[];
  /** Swipe on phones only; a two-column grid from the `sm` breakpoint up. */
  phonesOnly?: boolean;
}

/** A native scroll-snap row with dots, and arrows from `md` up. It never moves by itself. */
export const SnapCarousel = ({ children, labels, phonesOnly }: SnapCarouselProps) => {
  const listRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasOverflow, setHasOverflow] = useState(false);
  const count = Children.count(children);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;

    const observer = new ResizeObserver(() => setHasOverflow(list.scrollWidth > list.clientWidth + 2));
    observer.observe(list);
    return () => observer.disconnect();
  }, [count]);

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
        className={`relative -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 [scrollbar-width:none] [&>li]:w-[85%] [&>li]:shrink-0 [&>li]:snap-start [&::-webkit-scrollbar]:hidden ${
          phonesOnly
            ? 'sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:[&>li]:w-auto'
            : 'md:mx-0 md:scroll-px-0 md:gap-6 md:px-0 sm:[&>li]:w-[45%] lg:[&>li]:w-[31%]'
        }`}
      >
        {children}
      </ul>
      {hasOverflow && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button variant="secondary" size="icon" className="hidden size-11 shrink-0 md:inline-flex" onClick={() => goTo(activeIndex - 1)} icon={<ChevronLeft className="size-4" aria-hidden="true" />} ariaLabel="Previous">
            {null}
          </Button>
          <CarouselProgress count={count} activeIndex={activeIndex} onSelect={goTo} getLabel={(index) => `Show ${labels[index]}`} className="flex justify-center" />
          <Button variant="secondary" size="icon" className="hidden size-11 shrink-0 md:inline-flex" onClick={() => goTo(activeIndex + 1)} icon={<ChevronRight className="size-4" aria-hidden="true" />} ariaLabel="Next">
            {null}
          </Button>
        </div>
      )}
    </div>
  );
};
