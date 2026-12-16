'use client';

import { Contact } from '../components/contact/contact';
import { TemplateGallery } from '../components/template-gallery/template-gallery';
import { PageHero } from '../components/ui/page-hero/page-hero';
import { PageLayout } from '../components/ui/page-layout/page-layout';
import { useTinaPage } from '../hooks/tina/usePage';
import { getTemplatesPage } from '../lib/content';

export const TemplatesPage = () => {
  const { data: content, tinaField, rawPage } = useTinaPage('services/templates.json', getTemplatesPage());

  return (
    <PageLayout footer={<Contact />}>
      <PageHero
        label={content.label}
        labelTinaField={tinaField('label')}
        backgroundImage="/uploads/assets/img/services-hero.jpg"
        backgroundImageClassName="object-[60%_50%]"
        title={
          <h1 className="mb-8 font-display text-6xl font-medium leading-[0.95] tracking-tight text-white md:text-8xl lg:text-9xl" data-tina-field={tinaField('title')}>
            {content.title}<span className="text-vish-accent">.</span>
          </h1>
        }
        description={content.description}
        descriptionTinaField={tinaField('description')}
      />
      <section className="bg-black px-6 pb-28 pt-6 md:px-12 md:pb-36" data-tina-field={rawPage ? tinaField('templates') : undefined}>
        <div className="mx-auto max-w-[1400px] border-t border-white/10 pt-12">
          <TemplateGallery templates={content.templates} chooseLabel={content.chooseLabel} messageTemplate={content.messageTemplate} />
        </div>
      </section>
    </PageLayout>
  );
};
