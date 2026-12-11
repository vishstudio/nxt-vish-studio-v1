'use client';

import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Box,
  CalendarCheck,
  Check,
  LayoutTemplate,
  Megaphone,
  Monitor,
  Palette,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  getServicesPage,
  type ServiceCategory,
  type ServiceExplorerCopy,
  type ServiceShowcaseCopy,
} from '../../lib/content';
import { sortByCanonicalServiceOrder } from '../../lib/services';
import { useTinaSettings } from '../../hooks/useTinaVisualEditing';
import { getImageUrl } from '../../utils/imageUrl';
import { groupByCategory } from '../services-dropdown/services-dropdown';
import { Button } from '../ui/button/button';

interface ServiceCatalogueProps {
  services: ServiceCategory[];
  rawCategories?: unknown[];
  tinaField: (source: unknown, field?: string) => string | undefined;
  id?: string;
  variant?: 'explorer' | 'showcase';
  /** Section copy for the selected variant; defaults to the Services page document. */
  copy?: ServiceShowcaseCopy | ServiceExplorerCopy;
  /** Raw Tina object for `copy`, used for click-to-edit annotations. */
  rawCopy?: unknown;
}

const serviceIcons: Record<string, LucideIcon> = {
  'Social Media Marketing': Megaphone,
  'SaaS Products': Box,
  Websites: Monitor,
  'Website Templates': LayoutTemplate,
  Softwares: Box,
  'Mobile Apps': Smartphone,
  Branding: Palette,
  'AI Integrations & Automations': Bot,
};

const ServiceShowcase = ({ services, rawCategories, tinaField, id, copy: copyProp, rawCopy }: ServiceCatalogueProps) => {
  const copy = (copyProp ?? getServicesPage().showcase) as ServiceShowcaseCopy;
  const copyField = (name: string) => (rawCopy ? tinaField(rawCopy, name) : undefined);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const orderedServices = sortByCanonicalServiceOrder(services);
  const selectedService = orderedServices[selectedIndex] ?? orderedServices[0];
  const selectedRawCategory = rawCategories?.find(
    (category: any) => category?.category === selectedService?.category,
  );

  const selectPreviousService = () => {
    setSelectedIndex((currentIndex) =>
      (currentIndex - 1 + orderedServices.length) % orderedServices.length,
    );
  };

  const selectNextService = () => {
    setSelectedIndex((currentIndex) => (currentIndex + 1) % orderedServices.length);
  };

  useEffect(() => {
    if (shouldReduceMotion || isPaused || orderedServices.length < 2) {
      return;
    }

    const interval = window.setInterval(() => {
      setSelectedIndex((currentIndex) => (currentIndex + 1) % orderedServices.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [isPaused, orderedServices.length, shouldReduceMotion]);

  if (!selectedService) return null;

  return (
    <section
      id={id}
      className="relative overflow-hidden bg-black px-6 py-24 md:px-12 md:py-32"
      aria-labelledby="service-catalogue-title"
    >
      <img
        src="/assets/img/services-section.jpg"
        alt=""
        className="absolute -top-[10%] left-0 h-[120%] w-full object-cover opacity-20"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-black/75" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1400px]">
        <div className="mb-12 grid gap-6 md:mb-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(20rem,0.58fr)] lg:items-end lg:gap-16">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-vish-accent" data-tina-field={copyField('label')}>
              {copy.label}
            </p>
            <h2
              id="service-catalogue-title"
              className="mt-4 max-w-3xl font-display text-4xl font-medium leading-[0.98] tracking-tight text-white sm:text-5xl md:text-6xl"
              data-tina-field={copyField('heading')}
            >
              {copy.heading}<span className="text-vish-accent">.</span>
            </h2>
          </div>
          <p className="max-w-lg font-sans text-base leading-relaxed text-gray-400 lg:pb-1" data-tina-field={copyField('description')}>
            {copy.description}
          </p>
        </div>

        <div
          className="overflow-hidden rounded-3xl border border-white/10 bg-black/80 shadow-2xl shadow-black/50 backdrop-blur-xl lg:grid lg:grid-cols-[minmax(19rem,0.7fr)_minmax(0,1.3fr)]"
          onPointerEnter={() => setIsPaused(true)}
          onPointerLeave={() => setIsPaused(false)}
        >
          <div className="flex flex-col border-b border-white/10 px-6 py-7 sm:px-8 sm:py-9 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-vish-accent" data-tina-field={copyField('listLabel')}>
                {copy.listLabel}
              </p>
              <p className="font-mono text-xs tracking-[0.16em] text-white/45">
                {String(selectedIndex + 1).padStart(2, '0')} / {String(orderedServices.length).padStart(2, '0')}
              </p>
            </div>

            <nav className="mt-6" aria-label="Service catalogue">
              {orderedServices.map((service, index) => {
                const rawCategory = rawCategories?.find(
                  (category: any) => category?.category === service.category,
                );
                const isSelected = index === selectedIndex;

                return (
                  <button
                    key={service.category}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    onFocus={() => {
                      setIsPaused(true);
                      setSelectedIndex(index);
                    }}
                    onBlur={() => setIsPaused(false)}
                    className={`group relative flex w-full items-center gap-4 border-b border-white/10 py-4 text-left last:border-b-0 ${
                      isSelected ? 'text-white' : 'text-white/45 hover:text-white/80'
                    }`}
                    aria-pressed={isSelected}
                  >
                    <span className={`font-mono text-xs tracking-[0.16em] ${isSelected ? 'text-vish-accent' : 'text-white/30'}`}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`flex-1 font-display leading-none ${isSelected ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'}`}
                      data-tina-field={rawCategory ? tinaField(rawCategory, 'category') : undefined}
                    >
                      {service.category}
                    </span>
                    <span className={`size-1.5 shrink-0 rounded-full transition-colors ${isSelected ? 'bg-vish-accent' : 'bg-transparent group-hover:bg-white/60'}`} aria-hidden="true" />
                    {isSelected && !shouldReduceMotion && (
                      <motion.span
                        key={service.category}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 5, ease: 'linear' }}
                        className="absolute bottom-0 left-0 h-px w-full origin-left bg-vish-accent"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="mt-6">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-white/45">
                {shouldReduceMotion ? 'Manual selection' : isPaused ? 'Rotation paused' : 'Next service in 5 seconds'}
              </span>
            </div>
          </div>

          <div className="relative min-h-[26rem] overflow-hidden sm:min-h-[34rem] lg:min-h-full">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={selectedService.category}
                src={getImageUrl(selectedService.image)}
                alt={selectedService.imageAlt}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 size-full object-cover"
                data-tina-field={selectedRawCategory ? tinaField(selectedRawCategory, 'image') : undefined}
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/10 to-transparent" aria-hidden="true" />
            <div className="absolute inset-x-4 bottom-16 rounded-2xl border border-white/15 bg-black/65 px-5 py-5 shadow-xl shadow-black/30 backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:px-6 sm:py-6">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-vish-accent" data-tina-field={copyField('coversLabel')}>
                {copy.coversLabel}
              </p>
              <h3
                className="mt-3 max-w-2xl font-display text-3xl font-medium leading-[0.94] tracking-tight text-white sm:text-4xl"
                data-tina-field={selectedRawCategory ? tinaField(selectedRawCategory, 'category') : undefined}
              >
                {selectedService.category}<span className="text-vish-accent">.</span>
              </h3>
              <p
                className="mt-3 max-w-xl font-sans text-sm leading-relaxed text-gray-200 sm:text-base"
                data-tina-field={selectedRawCategory ? tinaField(selectedRawCategory, 'description') : undefined}
              >
                {selectedService.description}
              </p>
              <p className="mt-5 max-w-2xl border-t border-white/20 pt-4 font-sans text-sm leading-relaxed text-white/75">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45" data-tina-field={copyField('focusLabel')}>
                  {copy.focusLabel}{' '}
                </span>
                {selectedService.items.slice(0, 3).join(' · ')}
              </p>
            </div>
            {orderedServices.length > 1 && (
              <div className="absolute inset-x-4 bottom-4 z-10 flex items-center gap-2 sm:hidden">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 border-white/15 bg-black/65 font-mono uppercase tracking-[0.14em]"
                  onClick={selectPreviousService}
                  icon={<ArrowLeft className="size-3.5" />}
                  iconPosition="left"
                  ariaLabel="Previous service"
                >
                  Back
                </Button>
                <span className="min-w-12 text-center font-mono text-xs tracking-[0.16em] text-white/70" aria-live="polite">
                  {String(selectedIndex + 1).padStart(2, '0')} / {String(orderedServices.length).padStart(2, '0')}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 border-white/15 bg-black/65 font-mono uppercase tracking-[0.14em]"
                  onClick={selectNextService}
                  icon={<ArrowRight className="size-3.5" />}
                  ariaLabel="Next service"
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const ServiceExplorer = ({ services, rawCategories, tinaField, id, copy: copyProp, rawCopy }: ServiceCatalogueProps) => {
  const copy = (copyProp ?? getServicesPage().explorer) as ServiceExplorerCopy;
  const copyField = (name: string) => (rawCopy ? tinaField(rawCopy, name) : undefined);
  const { data: settings } = useTinaSettings();
  const orderedServices = sortByCanonicalServiceOrder(services);

  // Group the services the same way the navigation does, so both stay in step.
  const menuItems = settings.navigation.servicesMenu.items;
  const groups = groupByCategory(
    menuItems.map((item) => ({
      name: item.label,
      href: item.href,
      description: item.description,
      category: item.category,
      icon: Box,
    })),
  )
    .map(([category, items]) => ({
      category,
      services: items
        .map((item) => ({
          href: item.href,
          service: orderedServices.find((service) => service.category === item.name),
        }))
        .filter((entry): entry is { href: string; service: ServiceCategory } => Boolean(entry.service)),
    }))
    .filter((group) => group.services.length > 0);

  if (!orderedServices.length) return null;

  return (
    <section id={id} className="relative overflow-hidden bg-black px-6 py-24 md:px-12 md:py-32" aria-labelledby="service-catalogue-title">
      <img
        src="/assets/img/services-section.jpg"
        alt=""
        className="absolute -top-[10%] left-0 h-[120%] w-full object-cover opacity-30"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-black/55" aria-hidden="true" />
      <div className="absolute inset-0 bg-linear-to-b from-vish-bg/85 via-black/35 to-vish-bg/90" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1400px]">
        <div className="mb-14 flex flex-col justify-between gap-5 md:mb-20 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-vish-accent" data-tina-field={copyField('label')}>
              {copy.label}
            </p>
            <h2
              id="service-catalogue-title"
              className="mt-4 max-w-2xl font-display text-4xl font-medium leading-[0.98] tracking-tight text-white sm:text-5xl md:text-6xl"
              data-tina-field={copyField('heading')}
            >
              {copy.heading}<span className="text-vish-accent">.</span>
            </h2>
          </div>
          <p className="max-w-md font-sans text-base leading-relaxed text-gray-400" data-tina-field={copyField('description')}>
            {copy.description}
          </p>
        </div>

        <div className="space-y-16 md:space-y-24" data-testid="service-catalogue-panel">
          {groups.map((group) => (
            <div key={group.category}>
              {group.category ? (
                <div className="mb-8 flex items-center gap-4">
                  <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-vish-accent">{group.category}</h3>
                  <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
                </div>
              ) : null}
              <div className="grid gap-6 lg:grid-cols-2">
                {group.services.map(({ href, service }) => {
                  const rawCategory = rawCategories?.find(
                    (category: any) => category?.category === service.category,
                  );
                  const Icon = serviceIcons[service.category] ?? Box;

                  return (
                    <motion.article
                      key={service.category}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-60px' }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/80 text-white shadow-2xl shadow-black/40 backdrop-blur-xl"
                    >
                      <div className="relative aspect-[16/8] overflow-hidden">
                        <img
                          src={getImageUrl(service.image)}
                          alt={service.imageAlt}
                          loading="lazy"
                          className="absolute inset-0 size-full object-cover"
                          data-tina-field={rawCategory ? tinaField(rawCategory, 'image') : undefined}
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" aria-hidden="true" />
                        <span className="absolute bottom-5 left-6 flex size-11 items-center justify-center rounded-xl border border-white/15 bg-black/60 text-white backdrop-blur-md">
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col px-6 py-7 sm:px-8 sm:py-8">
                        <h4 className="font-display text-3xl font-medium leading-none tracking-tight sm:text-4xl">
                          <a
                            href={href}
                            className="group inline-flex items-center gap-3 transition-colors hover:text-vish-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vish-accent"
                            data-tina-field={rawCategory ? tinaField(rawCategory, 'category') : undefined}
                          >
                            <span>{service.category}<span className="text-vish-accent">.</span></span>
                            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                          </a>
                        </h4>
                        <p
                          className="mt-4 font-sans text-base leading-relaxed text-gray-400"
                          data-tina-field={rawCategory ? tinaField(rawCategory, 'description') : undefined}
                        >
                          {service.description}
                        </p>

                        <div className="mt-7 border-t border-white/10 pt-6">
                          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/45" data-tina-field={copyField('scopeLabel')}>
                            {copy.scopeLabel}
                          </p>
                          <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                            {service.items.map((item) => (
                              <li key={item} className="flex items-start gap-2.5 font-sans text-sm leading-snug text-gray-200">
                                <Check className="mt-0.5 size-4 shrink-0 text-vish-accent" aria-hidden="true" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-6 border-t border-white/10 pt-6">
                          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/45" data-tina-field={copyField('planLabel')}>
                            {copy.planLabel}
                          </p>
                          <ol className="mt-4 space-y-3">
                            {service.plan.map((step, index) => (
                              <li key={step} className="grid grid-cols-[1.75rem_1fr] gap-3">
                                <span className="font-mono text-xs leading-relaxed text-vish-accent">{String(index + 1).padStart(2, '0')}</span>
                                <span className="font-sans text-sm leading-relaxed text-gray-300">{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div className="mt-auto pt-8">
                          <Button
                            href={href}
                            variant="navigation"
                            size="md"
                            icon={<ArrowRight className="size-4" />}
                            iconPosition="right"
                            className="w-full sm:w-fit"
                            tinaField={rawCategory ? tinaField(rawCategory, 'ctaLabel') : undefined}
                          >
                            {service.ctaLabel || service.category}
                          </Button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 flex justify-center md:mt-24">
          <Button href="/book-call" variant="primary" size="lg" icon={<CalendarCheck className="size-4" />} dataConversionAction="book_free_call" tinaField={copyField('ctaLabel')}>
            {copy.ctaLabel}
          </Button>
        </div>
      </div>
    </section>
  );
};

export const ServiceCatalogue = ({ variant = 'explorer', ...props }: ServiceCatalogueProps) => {
  if (variant === 'showcase') {
    return <ServiceShowcase {...props} />;
  }

  return <ServiceExplorer {...props} />;
};
