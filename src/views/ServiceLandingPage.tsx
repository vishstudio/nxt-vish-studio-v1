'use client';

import { CalendarCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { CaseStudies } from '../components/case-studies/case-studies';
import { ServiceDetails } from '../components/service-details/service-details';
import { Contact } from '../components/contact/contact';
import { Button } from '../components/ui/button/button';
import { PageHero } from '../components/ui/page-hero/page-hero';
import { PageLayout } from '../components/ui/page-layout/page-layout';
import { useTinaPage } from '../hooks/tina/usePage';
import { getServicePage } from '../lib/content';
import {
  PROJECT_INQUIRY_ACTION,
  PROJECT_INQUIRY_ARIA_LABEL,
  PROJECT_INQUIRY_HREF,
} from '../lib/conversion';

interface ServiceLandingPageProps {
  /** File name in `content/pages/services`, e.g. `websites`. */
  slug: string;
}

export const ServiceLandingPage = ({ slug }: ServiceLandingPageProps) => {
  const { data: content, tinaField } = useTinaPage(`services/${slug}.json`, getServicePage(slug));

  return (
    <PageLayout footer={<Contact />}>
      <PageHero
        label={content.label}
        labelTinaField={tinaField('label')}
        backgroundImage="/uploads/assets/img/services-hero.jpg"
        backgroundImageClassName="object-[60%_50%]"
        title={
          <h1 className="mb-8 font-display text-6xl font-medium leading-[0.95] tracking-tight text-white md:text-8xl lg:text-9xl">
            <motion.span
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="block"
              data-tina-field={tinaField('title')}
            >
              {content.title}<span className="text-vish-accent">.</span>
            </motion.span>
          </h1>
        }
        description={content.description}
        descriptionTinaField={tinaField('description')}
        action={
          <Button
            href={PROJECT_INQUIRY_HREF}
            variant="cta"
            size="lg"
            icon={<CalendarCheck className="h-4 w-4" />}
            iconPosition="right"
            ariaLabel={PROJECT_INQUIRY_ARIA_LABEL}
            dataConversionAction={PROJECT_INQUIRY_ACTION}
            className="mt-8 font-mono text-xs font-semibold uppercase tracking-widest"
            tinaField={tinaField('primaryCtaLabel')}
          >
            {content.primaryCtaLabel}
          </Button>
        }
      />
      <ServiceDetails label={content.offersLabel} heading={content.offersHeading} items={content.offers} tinaField={tinaField('offers')} />
      <ServiceDetails label={content.stepsLabel} heading={content.stepsHeading} items={content.steps} tinaField={tinaField('steps')} numbered />
      <CaseStudies
        references={(content.caseStudies ?? []).map((item) => item.project)}
        layout={content.workLayout}
        label={content.workLabel}
        heading={content.workHeading}
        description={content.workDescription}
        tinaField={tinaField}
      />
      <div className="h-24 bg-black md:h-32" />
    </PageLayout>
  );
};
