'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button/button';

interface CarouselProgressProps {
  count: number;
  activeIndex: number;
  /** Jumps to a slide. Also used by the arrows unless `onPrevious`/`onNext` are given. */
  onSelect: (index: number) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  getLabel?: (index: number) => string;
  previousLabel?: string;
  nextLabel?: string;
  className?: string;
}

/** The progress control for every carousel: dots everywhere, plus left/right arrows from `md` up. */
export const CarouselProgress = ({
  count,
  activeIndex,
  onSelect,
  onPrevious = () => onSelect((activeIndex - 1 + count) % count),
  onNext = () => onSelect((activeIndex + 1) % count),
  getLabel = (index) => `Go to slide ${index + 1}`,
  previousLabel = 'Previous',
  nextLabel = 'Next',
  className = '',
}: CarouselProgressProps) => {
  if (count <= 1) {
    return null;
  }

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <Button variant="secondary" size="icon" className="hidden size-11 shrink-0 md:inline-flex" onClick={onPrevious} icon={<ChevronLeft className="size-4" aria-hidden="true" />} ariaLabel={previousLabel}>
        {null}
      </Button>
      <div className="flex items-center">
        {Array.from({ length: count }).map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onSelect(index)}
            aria-label={getLabel(index)}
            aria-current={index === activeIndex ? 'true' : undefined}
            className="group/dot flex h-8 items-center rounded-full px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-vish-accent"
          >
            <span
              className={`block h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${index === activeIndex ? 'w-8 bg-vish-accent' : 'w-1.5 bg-white/15 group-hover/dot:bg-white/40'
                }`}
            />
          </button>
        ))}
      </div>
      <Button variant="secondary" size="icon" className="hidden size-11 shrink-0 md:inline-flex" onClick={onNext} icon={<ChevronRight className="size-4" aria-hidden="true" />} ariaLabel={nextLabel}>
        {null}
      </Button>
    </div>
  );
};
