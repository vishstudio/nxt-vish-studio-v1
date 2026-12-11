'use client';

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { ArrowRight, ChevronDown, type LucideIcon } from 'lucide-react';

export interface ServicesDropdownItem {
  name: string;
  href: string;
  description: string;
  category?: string;
  icon: LucideIcon;
}

interface ServicesDropdownProps {
  label: string;
  items: ServicesDropdownItem[];
  overviewLabel: string;
  overviewHref: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  isActive?: boolean;
  triggerClassName: string;
}

/** Hover has to rest this long to open, so passing over the nav does not flash the panel. */
const openDelayMs = 150;
const closeDelayMs = 150;

// Categories appear in the order their first service is listed in the CMS.
export const groupByCategory = (items: ServicesDropdownItem[]) => {
  const groups = new Map<string, ServicesDropdownItem[]>();
  items.forEach((item) => {
    const category = item.category ?? '';
    groups.set(category, [...(groups.get(category) ?? []), item]);
  });
  return Array.from(groups);
};

export const ServicesDropdown = ({
  label,
  items,
  overviewLabel,
  overviewHref,
  isOpen,
  onOpenChange,
  isActive = false,
  triggerClassName,
}: ServicesDropdownProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | null>(null);
  const [pointerType, setPointerType] = useState('mouse');

  const clearTimer = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };

  const setOpen = (next: boolean) => {
    clearTimer();
    onOpenChange(next);
  };

  const setOpenLater = (next: boolean) => {
    clearTimer();
    timer.current = window.setTimeout(() => onOpenChange(next), next ? openDelayMs : closeDelayMs);
  };

  useEffect(() => clearTimer, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (rootRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      setOpen(false);
    };
    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  });

  const handleHover = (next: boolean) => (event: PointerEvent) => {
    // Touch devices fire hover events on tap; the click handler covers them.
    if (event.pointerType === 'mouse') setOpenLater(next);
  };

  const handleTriggerClick = (event: MouseEvent) => {
    // A mouse click never closes what hovering just opened. Keyboard and touch toggle.
    const isMouseClick = event.detail > 0 && pointerType === 'mouse';
    setOpen(isMouseClick ? true : !isOpen);
  };

  return (
    <div
      ref={rootRef}
      className="services-dropdown flex items-center"
      onPointerEnter={handleHover(true)}
      onPointerLeave={handleHover(false)}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        data-nav-link
        aria-current={isActive ? 'page' : undefined}
        aria-expanded={isOpen}
        aria-controls="services-dropdown-panel"
        className={triggerClassName}
        onPointerDown={(event) => setPointerType(event.pointerType)}
        onClick={handleTriggerClick}
      >
        {label}
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {/* Positioned against the nav pill and centred on the page (the pill sits 4.5rem left of centre below xl).
          It overlaps the pill's bottom padding, so the cursor never crosses a gap. */}
      <div
        id="services-dropdown-panel"
        className={`absolute left-[calc(50%+4.5rem)] top-[calc(100%-4px)] z-50 w-[min(60rem,calc(100vw-3rem))] -translate-x-1/2 pt-[5px] transition-all duration-200 xl:left-1/2 ${
          isOpen ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible opacity-0'
        }`}
      >
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-black/95 text-left shadow-2xl shadow-black/50 backdrop-blur-xl">
          <div className="grid grid-cols-3 gap-5 p-6">
            {groupByCategory(items).map(([category, services], groupIndex) => (
              <div key={category}>
                {category ? (
                  <p
                    id={`services-category-${groupIndex}`}
                    className="px-3 pb-4 font-mono text-[11px] uppercase tracking-widest text-vish-accent"
                  >
                    {category}
                  </p>
                ) : null}
                <ul className="space-y-3" aria-labelledby={category ? `services-category-${groupIndex}` : undefined}>
                  {services.map(({ name, href, description, icon: Icon }) => (
                    <li key={href}>
                      <a
                        href={href}
                        className="group/item flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vish-accent"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-white transition-colors group-hover/item:text-vish-accent" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-sans text-sm font-medium text-white">{name}</span>
                          <span className="mt-1.5 block font-sans text-sm leading-relaxed text-gray-300">{description}</span>
                        </span>
                        <ArrowRight
                          className="mt-0.5 h-4 w-4 shrink-0 text-vish-accent opacity-0 transition-all group-hover/item:translate-x-0.5 group-hover/item:opacity-100 group-focus-visible/item:opacity-100"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <a
            href={overviewHref}
            className="group/overview flex items-center justify-between border-t border-white/10 px-9 py-5 font-sans text-sm font-medium text-white transition-colors hover:bg-white/10 hover:text-vish-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vish-accent"
          >
            {overviewLabel}
            <ArrowRight className="h-4 w-4 text-vish-accent transition-transform group-hover/overview:translate-x-1" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
