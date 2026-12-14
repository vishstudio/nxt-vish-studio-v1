'use client';

import { useEffect, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent } from 'react';
import Link from 'next/link';
import { useAnimationFrame, useReducedMotion } from 'motion/react';
import { getImageUrl } from '../../utils/imageUrl';
import type { HeroGalleryItem } from '../../lib/content';

interface HeroGalleryProps {
  items: HeroGalleryItem[];
  tinaField?: string;
  /** Click-to-edit marker for each item, in the same order as `items`. */
  itemTinaFields?: (string | undefined)[];
}

// Degrees between neighbouring cards on the cylinder. Phones use wider cards, so a wider step.
const wideStep = 15;
const narrowStep = 22;
// Past this angle a card is outside the viewport and its projection grows without limit.
const maxVisibleAngle = 72;
const minSlots = 12;
const degreesPerSecond = 3;
const degreesPerPixel = 0.12;
const dragStartPx = 6;

/** Angle of a slot, wrapped so the ring loops: negative is left of centre, positive right. */
const getAngle = (index: number, rotation: number, step: number, slots: number) => {
  const circle = step * slots;
  const angle = (((index * step - rotation) % circle) + circle) % circle;
  return angle > circle / 2 ? angle - circle : angle;
};

// The viewer stands inside a cylinder, so cards come forward and grow toward the edges.
const getTransform = (angle: number) =>
  `translateZ(var(--radius)) rotateY(${-angle}deg) translateZ(calc(-1 * var(--radius)))`;

// Originals are only made transparent, because `visibility: hidden` would drop their links from the tab order.
const getVisibility = (angle: number, isCopy: boolean) => {
  const isOutside = Math.abs(angle) > maxVisibleAngle;
  return {
    visibility: isOutside && isCopy ? 'hidden' : 'visible',
    opacity: isOutside ? '0' : '1',
    pointerEvents: isOutside ? 'none' : 'auto',
  } as const;
};

const isVideoUrl = (url: string) => /\.(mp4|webm|m4v|mov|ogg)($|[?#])/i.test(url);

const getLinkLabel = (item: HeroGalleryItem) => {
  const page = item.href.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') ?? 'home';
  return `${item.alt ? `${item.alt}. ` : ''}Open the ${page} page`;
};

export const HeroGallery = ({ items, tinaField, itemTinaFields }: HeroGalleryProps) => {
  // State rather than a ref, so the observer attaches whenever the element appears.
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rotation = useRef(0);
  const drag = useRef<{ x: number; rotation: number } | null>(null);
  const hasDragged = useRef(false);
  const [step, setStep] = useState(wideStep);
  const [isPaused, setIsPaused] = useState(false);
  // Separate holds, so releasing one never cancels another. Hovering does not stop the gallery.
  const [isDragging, setIsDragging] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = hasMounted && prefersReducedMotion;

  const visibleItems = items
    .map((item, index) => ({ ...item, editField: itemTinaFields?.[index] }))
    .filter((item) => item.image);
  const copies = visibleItems.length ? Math.ceil(minSlots / visibleItems.length) : 0;
  const slots = Array.from({ length: copies }, () => visibleItems).flat();

  // Videos only run where they can be seen, and stop with the gallery or for reduced motion.
  const isMoving = isInView && !shouldReduceMotion && !isPaused;
  const playVideo = (card: HTMLElement, shouldPlay: boolean) => {
    const video = card.querySelector('video');
    // Only act on a change: this runs every frame, and a blocked play() must not be retried each time.
    if (!video || video.dataset.playing === String(shouldPlay)) return;
    video.dataset.playing = String(shouldPlay);
    if (shouldPlay) video.play().catch(() => {});
    else video.pause();
  };

  const paint = () => {
    cardRefs.current.slice(0, slots.length).forEach((card, index) => {
      if (!card) return;
      const angle = getAngle(index, rotation.current, step, slots.length);
      card.style.transform = getTransform(angle);
      const visibility = getVisibility(angle, index >= visibleItems.length);
      Object.assign(card.style, visibility);
      playVideo(card, isMoving && visibility.opacity === '1');
    });
  };

  useEffect(() => setHasMounted(true), []);

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 767px)');
    const update = () => setStep(narrow.matches ? narrowStep : wideStep);
    update();
    narrow.addEventListener('change', update);
    return () => narrow.removeEventListener('change', update);
  }, []);

  useEffect(paint);

  useEffect(() => {
    if (!container) return undefined;

    const observer = new IntersectionObserver((entries) => setIsInView(entries[entries.length - 1].isIntersecting));
    observer.observe(container);
    return () => observer.disconnect();
  }, [container]);

  useAnimationFrame((_, delta) => {
    if (!isInView || shouldReduceMotion || isPaused || isDragging || hasFocus) return;
    // Cap the delta so returning to a background tab does not jump the ring.
    rotation.current += (degreesPerSecond * Math.min(delta, 50)) / 1000;
    paint();
  });

  if (slots.length === 0) {
    return null;
  }

  const endDrag = () => {
    drag.current = null;
    setIsDragging(false);
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    hasDragged.current = false;
    drag.current = { x: event.clientX, rotation: rotation.current };
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!drag.current || !event.isPrimary) return;
    if (event.pointerType === 'mouse' && event.buttons === 0) {
      endDrag();
      return;
    }

    const distance = event.clientX - drag.current.x;
    if (!hasDragged.current && Math.abs(distance) < dragStartPx) return;

    if (!hasDragged.current) event.currentTarget.setPointerCapture(event.pointerId);
    hasDragged.current = true;
    rotation.current = drag.current.rotation - distance * degreesPerPixel;
    paint();
  };

  // A drag ends with a click on the card underneath; it must not navigate.
  const handleClickCapture = (event: MouseEvent) => {
    if (!hasDragged.current || event.detail === 0) return;
    hasDragged.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const handleFocus = (index: number) => (event: FocusEvent) => {
    if (!event.target.matches(':focus-visible')) return;
    // Bring the focused card to the centre and hold it there.
    rotation.current = index * step;
    setHasFocus(true);
    paint();
  };

  return (
    <div className="hero-gallery relative" data-tina-field={tinaField}>
      <div
        ref={setContainer}
        className="relative mx-auto h-[max(calc(var(--radius)*0.66),min(34vw,14rem))] max-w-[125rem] touch-pan-y touch-pinch-zoom overflow-clip [--card:calc(var(--radius)*0.36)] [--radius:clamp(15rem,32vw,38rem)] [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] [perspective:var(--radius)] md:h-[calc(var(--radius)*0.66)] md:[--card:calc(var(--radius)*0.243)] md:[--radius:clamp(22rem,min(32vw,58svh),38rem)]"
        role="group"
        aria-label="Selected work"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) endDrag();
        }}
        onClickCapture={handleClickCapture}
      >
        {slots.map((item, index) => {
          const isCopy = index >= visibleItems.length;
          const angle = getAngle(index, rotation.current, step, slots.length);
          const src = getImageUrl(item.image);
          const card = isVideoUrl(src) ? (
            <video
              // The fragment makes browsers show the first frame before playback starts.
              src={`${src}#t=0.001`}
              data-tina-field={item.editField}
              aria-label={isCopy ? undefined : item.alt || undefined}
              muted
              loop
              playsInline
              preload="metadata"
              disablePictureInPicture
              className="size-full object-cover"
            />
          ) : (
            <img
              src={src}
              data-tina-field={item.editField}
              alt={isCopy ? '' : item.alt}
              draggable={false}
              decoding="async"
              fetchPriority="low"
              className="size-full object-cover"
            />
          );
          const cardClassName =
            'block size-full select-none overflow-hidden rounded-lg bg-vish-subtle border border-transparent transition-colors hover:border-vish-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vish-accent md:rounded-xl';

          return (
            <div
              key={`${item.image}-${index}`}
              ref={(element) => { cardRefs.current[index] = element; }}
              aria-hidden={isCopy || undefined}
              className="absolute left-1/2 top-1/2 -ml-[calc(var(--card)/2)] -mt-[calc(var(--card)*0.67)] aspect-3/4 w-[var(--card)]"
              style={{
                transform: getTransform(angle),
                ...getVisibility(angle, isCopy),
              }}
            >
              {item.href ? (
                <Link
                  href={item.href}
                  className={cardClassName}
                  draggable={false}
                  aria-label={getLinkLabel(item)}
                  tabIndex={isCopy ? -1 : 0}
                  onFocus={handleFocus(index)}
                  onBlur={() => setHasFocus(false)}
                >
                  {card}
                </Link>
              ) : (
                <span className={cardClassName}>{card}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Out of sight until reached by keyboard, so the moving row can still be stopped. */}
      {!shouldReduceMotion && (
        <button
          type="button"
          className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-0 focus-visible:right-4 focus-visible:z-10 focus-visible:rounded-full focus-visible:border focus-visible:border-vish-accent focus-visible:bg-black focus-visible:px-4 focus-visible:py-2 focus-visible:font-mono focus-visible:text-xs focus-visible:text-white"
          onClick={() => setIsPaused((paused) => !paused)}
        >
          {isPaused ? 'Start gallery movement' : 'Pause gallery movement'}
        </button>
      )}
    </div>
  );
};
