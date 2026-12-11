'use client';

interface CarouselProgressProps {
  count: number;
  activeIndex: number;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  /** Makes each dot a button that jumps to its slide. */
  onSelect?: (index: number) => void;
  getLabel?: (index: number) => string;
  /** Fractional slide position (interactive dots only), so the active mark can follow a drag. */
  position?: number;
  /** Disables easing while the position is being dragged. */
  isDragging?: boolean;
}

export const CarouselProgress = ({
  count,
  activeIndex,
  orientation = 'horizontal',
  className = '',
  onSelect,
  getLabel = (index) => `Go to slide ${index + 1}`,
  position = activeIndex,
  isDragging = false,
}: CarouselProgressProps) => {
  if (count <= 1) {
    return null;
  }

  const getDotClassName = (index: number) => `block rounded-full transition-all duration-300 ${
    orientation === 'vertical'
      ? index === activeIndex
        ? 'h-8 w-1.5 bg-vish-accent'
        : 'h-1.5 w-1.5 bg-white/15'
      : index === activeIndex
        ? 'h-1.5 w-8 bg-vish-accent'
        : 'h-1.5 w-1.5 bg-white/15'
  }`;

  // 1 on the current slide, 0 one or more slides away, in between while moving.
  const getWeight = (index: number) => {
    const distance = (((index - position) % count) + count) % count;
    return Math.max(0, 1 - Math.min(distance, count - distance));
  };
  const easing = isDragging ? '' : 'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

  return (
    <div
      className={`${orientation === 'vertical' ? 'flex-col items-center gap-3' : `items-center ${onSelect ? 'gap-0 [--dot:5px] [--pill:14px] sm:[--dot:6px] sm:[--pill:32px]' : 'gap-2'}`} ${className}`}
      aria-hidden={onSelect ? undefined : true}
    >
      {Array.from({ length: count }).map((_, index) =>
        onSelect ? (
          <button
            key={index}
            type="button"
            onClick={() => onSelect(index)}
            aria-label={getLabel(index)}
            aria-current={index === activeIndex ? 'true' : undefined}
            className="flex h-8 items-center justify-center rounded-full px-[5px] focus:outline-none focus-visible:ring-2 focus-visible:ring-vish-accent sm:px-[9px]"
          >
            <span
              className={`relative block h-[var(--dot)] overflow-hidden rounded-full bg-white/35 ${easing}`}
              style={{ width: `calc(var(--dot) + (var(--pill) - var(--dot)) * ${getWeight(index)})` }}
            >
              <span className={`absolute inset-0 bg-vish-accent ${easing}`} style={{ opacity: getWeight(index) }} />
            </span>
          </button>
        ) : (
          <span key={index} className={getDotClassName(index)} />
        ),
      )}
    </div>
  );
};
