'use client';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { ArrowUpRight, CalendarCheck, ShieldCheck } from 'lucide-react';
import { useTinaPartners } from '../../hooks/useTinaVisualEditing';
import { PROJECT_INQUIRY_ACTION, PROJECT_INQUIRY_HREF } from '../../lib/conversion';
import { Button } from '../ui/button/button';
import { SectionTitle } from '../ui/section-title/section-title';

interface TrustedPartnersProps {
  variant?: 'full' | 'strip';
}

export const TrustedPartners = ({ variant = 'full' }: TrustedPartnersProps) => {
  const { data, tinaField, rawPartners } = useTinaPartners();
  const partners = data.partners;
  const proofPoints = data.proofPoints;
  const shouldReduceMotion = useReducedMotion();
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);

  if (variant === 'strip') {
    return (
      <section
        className="trusted-partners-strip border-y border-white/10 bg-vish-bg text-white"
        aria-label="Trusted partners"
      >
        <div
          className="overflow-hidden"
          onPointerEnter={() => setIsMarqueePaused(true)}
          onPointerLeave={() => setIsMarqueePaused(false)}
        >
          <div
            className="partner-marquee flex w-max items-center py-8 sm:py-10"
            data-paused={shouldReduceMotion || isMarqueePaused ? 'true' : undefined}
          >
            {[...partners, ...partners].map((partner, index) => {
                const isDuplicate = index >= partners.length;
                const className = 'group inline-flex shrink-0 items-center gap-5 border-r border-white/10 px-6 font-display text-4xl font-semibold leading-none tracking-tight text-white/75 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-vish-accent focus-visible:ring-offset-4 focus-visible:ring-offset-black sm:px-9 sm:text-5xl md:px-12 md:text-6xl';
                const name = <span>{partner.name}</span>;

                return partner.url ? (
                  <a
                    key={`${partner.name}-${index}`}
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={className}
                    aria-hidden={isDuplicate || undefined}
                    tabIndex={isDuplicate ? -1 : undefined}
                    onFocus={() => setIsMarqueePaused(true)}
                    onBlur={() => setIsMarqueePaused(false)}
                  >
                    {name}
                  </a>
                ) : (
                  <span key={`${partner.name}-${index}`} className={className} aria-hidden={isDuplicate || undefined}>
                    {name}
                  </span>
                );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="trusted-partners bg-vish-bg px-6 py-20 md:px-12 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <p
              className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-vish-accent"
              data-tina-field={tinaField('partnersLabel')}
            >
              {data.partnersLabel}
            </p>
            <SectionTitle
              size="sm"
              className="max-w-xl leading-[1.04]"
              tinaField={tinaField('trustHeading')}
            >
              {data.trustHeading}
            </SectionTitle>

            <p
              className="mt-6 max-w-md font-sans text-base leading-relaxed text-vish-gray md:text-lg"
              data-tina-field={tinaField('trustDescription')}
            >
              {data.trustDescription}
            </p>
            <div className="mt-8 hidden md:block">
              <Button
                href={PROJECT_INQUIRY_HREF}
                variant="cta"
                size="md"
                icon={<CalendarCheck className="h-4 w-4" />}
                iconPosition="right"
                dataConversionAction={PROJECT_INQUIRY_ACTION}
                className="w-full font-mono text-xs font-semibold uppercase tracking-widest sm:w-auto"
                tinaField={tinaField('ctaLabel')}
              >
                {data.ctaLabel}
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
              {partners.map((partner, index) => {
                const isLastOddPartner = partners.length % 2 !== 0 && index === partners.length - 1;
                const cellClassName = `group flex min-h-[6rem] items-center justify-between gap-5 bg-vish-bg p-5 md:p-6 ${
                  isLastOddPartner ? 'sm:col-span-2' : ''
                }`;
                const partnerContent = (
                  <>
                    <span
                      className="font-display text-xl font-medium leading-tight text-white transition-colors duration-300 group-hover:text-vish-accent md:text-2xl"
                      data-tina-field={rawPartners?.partners?.[index] ? tinaField(rawPartners.partners[index], 'name') : undefined}
                    >
                      {partner.name}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-vish-gray transition-colors duration-300 group-hover:border-vish-accent/40 group-hover:text-vish-accent">
                      {partner.url ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                    </span>
                  </>
                );

                return partner.url ? (
                  <a
                    key={partner.name}
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${cellClassName} transition-colors duration-300 hover:bg-white/[0.03]`}
                  >
                    {partnerContent}
                  </a>
                ) : (
                  <div
                    key={partner.name}
                    className={cellClassName}
                  >
                    {partnerContent}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {proofPoints.map((proof, index) => (
                <div key={proof.label} className="rounded-2xl border border-white/10 px-5 py-4">
                  <p
                    className="font-display text-2xl font-medium leading-none text-white md:text-3xl"
                    data-tina-field={rawPartners?.proofPoints?.[index] ? tinaField(rawPartners.proofPoints[index], 'value') : undefined}
                  >
                    {proof.value}
                  </p>
                  <p
                    className="mt-2 font-mono text-[0.66rem] font-semibold uppercase tracking-widest text-vish-gray"
                    data-tina-field={rawPartners?.proofPoints?.[index] ? tinaField(rawPartners.proofPoints[index], 'label') : undefined}
                  >
                    {proof.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
          <div className="md:hidden">
            <Button
              href={PROJECT_INQUIRY_HREF}
              variant="cta"
              size="md"
              icon={<CalendarCheck className="h-4 w-4" />}
              iconPosition="right"
              dataConversionAction={PROJECT_INQUIRY_ACTION}
              className="w-full font-mono text-xs font-semibold uppercase tracking-widest"
              tinaField={tinaField('ctaLabel')}
            >
              {data.ctaLabel}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
