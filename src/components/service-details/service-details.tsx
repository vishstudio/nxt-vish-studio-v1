'use client';

import type { ServiceDetail } from '../../lib/content';
import { SectionTitle } from '../ui/section-title/section-title';

interface ServiceDetailsProps {
  label?: string;
  heading?: string;
  items?: ServiceDetail[];
  /** Numbers the cards, for steps that happen in order. */
  numbered?: boolean;
  tinaField?: string;
}

/** A headed grid of short cards: what a service includes, or how it runs. */
export const ServiceDetails = ({ label, heading, items, numbered, tinaField }: ServiceDetailsProps) => {
  if (!items?.length) {
    return null;
  }

  const List = numbered ? 'ol' : 'ul';

  return (
    <section className="service-details bg-black px-6 pt-20 md:px-12 md:pt-28">
      <div className="mx-auto max-w-[1400px] border-t border-white/10 pt-12">
        <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-vish-accent">{label}</p>
        <SectionTitle size="md" className="mb-10">{heading ?? ''}</SectionTitle>
        <List className={`grid gap-4 sm:grid-cols-2 ${numbered ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`} data-tina-field={tinaField}>
          {items.map((item, index) => (
            <li key={`${item.title}-${index}`} className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 md:p-8">
              {numbered && <p className="mb-6 font-mono text-xs text-vish-accent">{String(index + 1).padStart(2, '0')}</p>}
              <h3 className="font-display text-xl font-medium text-white md:text-2xl">{item.title}</h3>
              <p className="mt-3 font-sans text-sm leading-relaxed text-gray-400 md:text-base">{item.text}</p>
            </li>
          ))}
        </List>
      </div>
    </section>
  );
};
