'use client';

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useTinaHome, useTinaSettings } from '../../hooks/useTinaVisualEditing';
import { CarouselProgress } from '../carousel-progress/CarouselProgress';
import { Button } from '../ui/button/button';
import { getImageUrl, isVideoUrl } from '../../utils/imageUrl';
import type { ServiceSlide } from '../../lib/content';

interface ServiceCarouselProps {
  /** Defaults to the home page slides (editable in Tina). */
  slides?: ServiceSlide[];
}

const swipeThresholdPx = 40;
const dragStartPx = 8;
const autoAdvanceMs = 5000;
// Above this, the dots no longer fit beside the arrows on a 320px screen.
const maxPhoneDots = 8;

/** Shortest signed distance from the active slide, so the track loops in both directions. */
const getSlideOffset = (index: number, activeIndex: number, count: number) => {
  const distance = (index - activeIndex + count) % count;
  return distance > count / 2 ? distance - count : distance;
};

/** A looping, muted video that only runs while its slide is the one being looked at. */
const SlideVideo = ({ src, label, isPlaying }: { src: string; label: string; isPlaying: boolean }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // play() can be refused (e.g. low-power mode); the first frame stays on screen.
    if (isPlaying) video.play().catch(() => { });
    else video.pause();
  }, [isPlaying]);

  return (
    <video
      ref={videoRef}
      // The fragment makes browsers show the first frame before playback starts.
      src={`${src}#t=0.001`}
      aria-label={label}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      className="size-full object-cover"
    />
  );
};

export const ServiceCarousel = ({ slides: slidesProp }: ServiceCarouselProps) => {
  const { data: home } = useTinaHome();
  const slides = slidesProp ?? home.serviceSlides;
  const [selection, setSelection] = useState({ current: 0, previous: 0 });
  const slideRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pointerStartX = useRef<number | null>(null);
  const hasSwiped = useRef(false);
  // State rather than a ref, so the observer re-attaches if the element is replaced.
  const [section, setSection] = useState<HTMLElement | null>(null);
  // How far the track is being dragged, as a fraction of one slide.
  const [drag, setDrag] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  // Only visitor-initiated changes are announced; automatic ones would talk over the page.
  const [announcement, setAnnouncement] = useState('');
  const prefersReducedMotion = useReducedMotion();
  const { data: settings } = useTinaSettings();
  // The same one-line description each service has in the navigation menu.
  const descriptions = new Map(settings.navigation.servicesMenu.items.map((item) => [item.href, item.description]));
  // The server cannot know the preference, so apply it only after hydration.
  const shouldReduceMotion = hasMounted && prefersReducedMotion;
  const count = slides.length;
  const hasManySlides = count > maxPhoneDots;
  const isDragging = drag !== 0;
  const isAutoAdvancing =
    count > 1 && isInView && !shouldReduceMotion && !isPaused && !isHovered && !hasKeyboardFocus && !isPressed;

  useEffect(() => setHasMounted(true), []);

  useEffect(() => {
    if (!section) return undefined;

    const observer = new IntersectionObserver((entries) => setIsInView(entries[entries.length - 1].isIntersecting), { threshold: 0.4 });
    observer.observe(section);
    return () => observer.disconnect();
  }, [section]);

  // Restarts after every slide change, so a manual move gets the full delay too.
  useEffect(() => {
    if (!isAutoAdvancing) return undefined;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setSelection(({ current }) => ({ current: (current + 1) % count, previous: current % count }));
    }, autoAdvanceMs);

    return () => window.clearInterval(timer);
  }, [isAutoAdvancing, selection, count]);

  if (count === 0) {
    return null;
  }

  const activeIndex = selection.current % count;
  const previousIndex = selection.previous % count;
  const shift = getSlideOffset(activeIndex, previousIndex, count);
  const goTo = (index: number) => {
    const next = (index + count) % count;
    if (next === activeIndex) return;
    setSelection({ current: next, previous: activeIndex });
    setAnnouncement(`${slides[next].title}, slide ${next + 1} of ${count}`);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    // Leave browser shortcuts such as Alt/Cmd + Left (Back) alone.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    const nextIndex = (activeIndex + (event.key === 'ArrowRight' ? 1 : -1) + count) % count;
    // Keep focus on the slide being viewed instead of leaving it on a hidden one.
    if (slideRefs.current.includes(document.activeElement as HTMLAnchorElement)) {
      slideRefs.current[nextIndex]?.focus({ preventScroll: true });
    }
    goTo(nextIndex);
  };

  const cancelDrag = () => {
    pointerStartX.current = null;
    setIsPressed(false);
    setDrag(0);
  };

  const handlePointerDown = (event: PointerEvent) => {
    // A second finger means a pinch, not a swipe.
    if (!event.isPrimary) {
      cancelDrag();
      return;
    }
    // Right and middle clicks open menus or tabs; they never start a drag.
    if (event.button !== 0) return;
    setIsPressed(true);
    pointerStartX.current = event.clientX;
    hasSwiped.current = false;
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (pointerStartX.current === null || !event.isPrimary || count < 2) return;

    // The button was released somewhere we could not see.
    if (event.pointerType === 'mouse' && event.buttons === 0) {
      cancelDrag();
      return;
    }

    const distance = event.clientX - pointerStartX.current;
    if (!isDragging && Math.abs(distance) < dragStartPx) return;

    // Capture only once it is clearly a drag, so a plain click still reaches the link.
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
      // Forget the last move so no slide is still treated as looping during this drag.
      setSelection(({ current }) => ({ current, previous: current }));
    }
    hasSwiped.current = true;
    const slideWidth = slideRefs.current[activeIndex]?.offsetWidth || 1;
    setDrag(Math.max(-1, Math.min(1, distance / slideWidth)));
  };

  const handleTrackLeave = (event: PointerEvent) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) cancelDrag();
  };

  const togglePause = () => {
    // Pressing Play must start the slides even though the button is still hovered or focused.
    if (isPaused) {
      setIsHovered(false);
      setHasKeyboardFocus(false);
    }
    setIsPaused(!isPaused);
  };

  const handleHover = (event: PointerEvent) => {
    // Touch has no hover; reacting to it would leave the carousel stuck.
    if (event.pointerType === 'mouse') setIsHovered(event.type === 'pointerenter');
  };

  const handleFocus = (event: FocusEvent) => {
    setHasKeyboardFocus(event.target.matches(':focus-visible'));
  };

  const handlePointerUp = (event: PointerEvent) => {
    const startX = pointerStartX.current;
    cancelDrag();
    if (startX === null) return;

    const distance = event.clientX - startX;
    if (Math.abs(distance) < swipeThresholdPx) return;

    hasSwiped.current = true;
    goTo(activeIndex + (distance < 0 ? 1 : -1));
  };

  // A swipe ends with a click on the slide underneath; it must not navigate.
  const handleClickCapture = (event: MouseEvent) => {
    // detail is 0 for keyboard and assistive-technology activation, which is never a swipe.
    if (!hasSwiped.current || event.detail === 0) return;

    hasSwiped.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <section
      ref={setSection}
      className="service-carousel bg-vish-bg py-12 text-white md:py-20"
      aria-roledescription="carousel"
      aria-labelledby="service-carousel-title"
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={() => setHasKeyboardFocus(false)}
    >
      <h2 id="service-carousel-title" className="sr-only">Explore our services</h2>
      <div
        className="grid touch-pan-y touch-pinch-zoom overflow-clip py-2 [--slide-gap:0.75rem] md:[--slide-gap:1.5rem] xl:[--slide-gap:3rem]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={cancelDrag}
        onPointerLeave={handleTrackLeave}
        onClickCapture={handleClickCapture}
      >
        {slides.map((slide, index) => {
          const offset = getSlideOffset(index, activeIndex, count);
          const isActive = offset === 0;
          const position = offset + drag;
          const isNeighbour = !isActive && Math.abs(position) < 1.5;
          const image = getImageUrl(slide.image);
          const description = descriptions.get(slide.href);
          // A slide looping to the other side jumps there instead of sweeping across the viewport.
          const isWrapping = offset !== getSlideOffset(index, previousIndex, count) - shift;

          return (
            <div
              key={`${slide.href}-${index}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              aria-hidden={!isActive}
              onPointerEnter={handleHover}
              onPointerLeave={handleHover}
              className={`col-start-1 row-start-1 w-[80%] justify-self-center duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:w-[72%] xl:w-[min(64%,72rem)] ${isWrapping || isDragging ? 'transition-none' : 'transition'} ${isActive
                ? 'z-20'
                : isNeighbour
                  ? 'z-10 scale-[0.94] opacity-45 hover:opacity-70'
                  : 'pointer-events-none z-0 scale-[0.94] opacity-0'
                }`}
              style={{ translate: `calc(${position} * (100% + var(--slide-gap))) 0` }}
            >
              <Link
                ref={(element) => { slideRefs.current[index] = element; }}
                href={slide.href || '/services'}
                tabIndex={isActive ? 0 : -1}
                draggable={false}
                aria-label={`Explore ${slide.title}${image && slide.imageAlt ? `: ${slide.imageAlt}` : ''}${description ? `. ${description}` : ''}`}
                onClick={(event) => {
                  // Side slides come to the centre first; only the centred slide navigates.
                  if (isActive || event.metaKey || event.ctrlKey || event.shiftKey) return;
                  event.preventDefault();
                  goTo(index);
                }}
                className="group/slide relative block aspect-video select-none overflow-hidden rounded-2xl border border-white/10 bg-vish-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vish-accent md:rounded-3xl"
              >
                {image && isVideoUrl(image) ? (
                  <SlideVideo
                    src={image}
                    label={slide.imageAlt || slide.title}
                    isPlaying={isActive && isInView && !isPaused && !shouldReduceMotion}
                  />
                ) : image ? (
                  <img
                    src={image}
                    alt={slide.imageAlt || slide.title}
                    draggable={false}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                ) : null}
                {/* The title always shows over the artwork; the description only on hover or keyboard focus. */}
                <span
                  className={`absolute inset-0 flex flex-col justify-end p-5 md:p-10 ${image ? 'bg-linear-to-t from-black/90 via-black/35 to-transparent' : ''
                    }`}
                >
                  <span className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-vish-accent md:mb-3">
                    Services
                  </span>
                  <span className="font-display text-2xl font-medium leading-none tracking-tight text-white sm:text-4xl lg:text-6xl">
                    {slide.title}<span className="text-vish-accent">.</span>
                  </span>
                  {description ? (
                    <span className="grid grid-rows-[0fr] opacity-0 transition-all duration-300 group-hover/slide:grid-rows-[1fr] group-hover/slide:opacity-100 group-focus-visible/slide:grid-rows-[1fr] group-focus-visible/slide:opacity-100 motion-reduce:transition-none">
                      <span className="overflow-hidden">
                        <span className="block pt-2 font-sans text-sm leading-relaxed text-gray-300 md:pt-4 md:text-lg">
                          {description}
                        </span>
                      </span>
                    </span>
                  ) : null}
                </span>
              </Link>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-1.5 px-1 md:mt-8 md:gap-3">
          <Button
            variant="secondary"
            size="icon"
            className="size-11 shrink-0"
            onClick={() => goTo(activeIndex - 1)}
            icon={<ChevronLeft className="size-4" aria-hidden="true" />}
            ariaLabel="Previous service"
          >
            {null}
          </Button>
          <CarouselProgress
            count={count}
            activeIndex={activeIndex}
            onSelect={goTo}
            position={activeIndex - drag}
            isDragging={isDragging}
            getLabel={(index) => `Show ${slides[index].title}`}
            className={`${hasManySlides ? 'hidden sm:flex' : 'flex'} h-11 rounded-full border border-white/10 bg-white/[0.035] px-1 sm:px-2 md:px-3`}
          />
          {hasManySlides && (
            <span className="min-w-16 text-center text-sm tabular-nums text-white/70 sm:hidden" aria-hidden="true">
              {activeIndex + 1} / {count}
            </span>
          )}
          <Button
            variant="secondary"
            size="icon"
            className="size-11 shrink-0"
            onClick={() => goTo(activeIndex + 1)}
            icon={<ChevronRight className="size-4" aria-hidden="true" />}
            ariaLabel="Next service"
          >
            {null}
          </Button>
          {/* No visible pause control; keyboard users still get one when they tab to it. */}
          {!shouldReduceMotion && (
            <button
              type="button"
              onClick={togglePause}
              className="sr-only focus-visible:not-sr-only focus-visible:rounded-full focus-visible:border focus-visible:border-white/15 focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:outline-2 focus-visible:outline-vish-accent"
            >
              {isPaused ? 'Start automatic slides' : 'Pause automatic slides'}
            </button>
          )}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
};
