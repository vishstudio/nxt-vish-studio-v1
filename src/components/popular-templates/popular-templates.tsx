'use client';

import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useTinaPage } from '../../hooks/tina/usePage';
import { useTinaHome } from '../../hooks/useTinaVisualEditing';
import { getTemplateId, getTemplatesPage } from '../../lib/content';
import { Button } from '../ui/button/button';
import { Media } from '../ui/media/media';
import { SectionTitle } from '../ui/section-title/section-title';
import { SnapCarousel } from '../ui/snap-carousel/snap-carousel';

const templatesPage = '/services/templates';

export const PopularTemplates = () => {
  const { data, tinaField, rawHomePage } = useTinaHome();
  const content = data.popularTemplates;
  const raw = rawHomePage?.popularTemplates;

  const templatesPageContent = useTinaPage('services/templates.json', getTemplatesPage());
  const items = templatesPageContent.data.templates.filter((template) => template.popular);

  if (!content || !items.length) {
    return null;
  }

  return (
    <section className="popular-templates bg-vish-bg px-6 py-24 md:px-12 md:py-32" aria-labelledby="popular-templates-title">
      <div className="mx-auto w-full max-w-[1400px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-3xl">
            <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-vish-accent" data-tina-field={tinaField(raw, 'label')}>
              {content.label}
            </p>
            <SectionTitle id="popular-templates-title" size="md" className="mb-4 md:mb-6 md:text-6xl lg:text-7xl" tinaField={tinaField(raw, 'heading')}>
              {content.heading}
            </SectionTitle>
            <p className="max-w-2xl font-sans text-base leading-relaxed text-vish-gray md:text-lg" data-tina-field={tinaField(raw, 'description')}>
              {content.description}
            </p>
          </div>
          <Button
            href={templatesPage}
            variant="navigation"
            size="md"
            icon={<ArrowUpRight className="h-5 w-5" />}
            iconPosition="right"
            className="hidden w-fit md:inline-flex"
          >
            {content.buttonLabel}
          </Button>
        </motion.div>

        <SnapCarousel labels={items.map((item) => item.name)} phonesOnly autoScroll>
          {items.map((item, index) => (

              <li key={`${item.name}-${index}`}>
                <Link
                  href={`${templatesPage}#${getTemplateId(item.name)}`}
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vish-accent"
                  data-cursor="project"
                >
                  <div className="aspect-4/3 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035]">
                    <Media
                      src={item.images?.[0] ?? ''}
                      alt={item.imageAlt || item.name}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition duration-500 group-hover:scale-[1.025]"
                    />
                  </div>
                  <p className="pt-4 font-mono text-[0.68rem] font-semibold uppercase tracking-widest text-vish-gray">{item.category}</p>
                  <h3 className="mt-2 font-display text-2xl font-medium leading-none text-white md:text-3xl">
                    {item.name}
                    <span className="text-vish-accent">.</span>
                  </h3>
                  <p className="mt-3 max-w-md font-sans text-sm leading-relaxed text-gray-400 md:text-base">{item.description}</p>
                </Link>
              </li>
          ))}
        </SnapCarousel>

        {/* On phones the button follows the cards, as in Selected Case Studies. */}
        <div className="mt-12 flex md:hidden">
          <Button
            href={templatesPage}
            variant="navigation"
            size="md"
            icon={<ArrowUpRight className="h-5 w-5" />}
            iconPosition="right"
            className="w-full"
          >
            {content.buttonLabel}
          </Button>
        </div>
      </div>
    </section>
  );
};
