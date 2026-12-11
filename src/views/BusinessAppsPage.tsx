'use client';
import { useEffect } from 'react';
import { ArrowUpRight, CalendarCheck, Check } from 'lucide-react';
import { Contact } from '../components/contact/contact';
import { Button } from '../components/ui/button/button';
import { PageHero } from '../components/ui/page-hero/page-hero';
import { PageLayout } from '../components/ui/page-layout/page-layout';
import { SectionTitle } from '../components/ui/section-title/section-title';
import { useTinaBusinessApps } from '../hooks/tina/useTinaBusinessApps';
import { PROJECT_INQUIRY_ACTION, PROJECT_INQUIRY_HREF } from '../lib/conversion';
import { getImageUrl } from '../utils/imageUrl';

export const BusinessAppsPage = () => {
  const { data: content, tinaField } = useTinaBusinessApps();
  // Tina returns null for empty lists and blank entries while a new item is being edited.
  const apps = (content.apps ?? []).filter((app) => app?.name);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <PageLayout footer={<Contact />}>
      <PageHero
        label={content.heroLabel}
        labelTinaField={tinaField('heroLabel')}
        title={
          <h1 className="mb-8 font-display text-5xl font-medium leading-[0.95] tracking-tight text-white md:text-8xl lg:text-9xl">
            <span className="block" data-tina-field={tinaField('heroTitleLine1')}>{content.heroTitleLine1}</span>{' '}
            <span className="block text-vish-gray" data-tina-field={tinaField('heroTitleLine2')}>
              {content.heroTitleLine2}
              <span className="text-vish-accent">.</span>
            </span>
          </h1>
        }
        description={content.heroDescription}
        descriptionTinaField={tinaField('heroDescription')}
        action={
          <div className="mt-10">
            <Button
              variant="cta"
              size="lg"
              href={PROJECT_INQUIRY_HREF}
              dataConversionAction={PROJECT_INQUIRY_ACTION}
              icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
              tinaField={tinaField('heroCtaLabel')}
            >
              {content.heroCtaLabel}
            </Button>
          </div>
        }
      />

      <section className="business-apps px-6 py-24 md:px-12">
        <div className="mx-auto max-w-350">
          {apps.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
              <h2 className="font-display text-3xl text-white md:text-5xl" data-tina-field={tinaField('emptyHeading')}>
                {content.emptyHeading}
              </h2>
              <p className="mt-5 max-w-xl text-gray-400" data-tina-field={tinaField('emptyMessage')}>
                {content.emptyMessage}
              </p>
              <Button
                variant="outline"
                href={PROJECT_INQUIRY_HREF}
                dataConversionAction={PROJECT_INQUIRY_ACTION}
                className="mt-8"
                tinaField={tinaField('emptyCtaLabel')}
              >
                {content.emptyCtaLabel}
              </Button>
            </div>
          ) : (
            <>
              <SectionTitle size="lg" tinaField={tinaField('appsHeading')}>
                {content.appsHeading}
              </SectionTitle>
              <ul className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
                {apps.map((app) => (
                  <li key={app.name} className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
                    {app.image ? (
                      <img
                        src={getImageUrl(app.image)}
                        alt={`${app.name} screenshot`}
                        loading="lazy"
                        className="aspect-16/10 w-full object-cover"
                      />
                    ) : null}
                    <div className="flex flex-1 flex-col items-start p-8">
                      {app.audience ? (
                        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-vish-accent">{app.audience}</p>
                      ) : null}
                      <h3 className="font-display text-3xl text-white">{app.name}</h3>
                      {app.description ? <p className="mt-4 text-gray-400">{app.description}</p> : null}
                      <ul className="mt-6 space-y-2">
                        {(app.features ?? []).map((feature) => (
                          <li key={feature} className="flex gap-3 text-sm text-gray-300">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-vish-accent" aria-hidden="true" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto flex flex-wrap gap-3 pt-8">
                        <Button
                          variant="cta"
                          href={PROJECT_INQUIRY_HREF}
                          dataConversionAction={PROJECT_INQUIRY_ACTION}
                          ariaLabel={`${content.appCtaLabel}: ${app.name}`}
                        >
                          {content.appCtaLabel}
                        </Button>
                        {app.url ? (
                          <Button
                            variant="outline"
                            href={app.url}
                            ariaLabel={`${content.appLinkLabel}: ${app.name}`}
                            icon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                          >
                            {content.appLinkLabel}
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </PageLayout>
  );
};
