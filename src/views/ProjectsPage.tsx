'use client';
import { motion } from 'motion/react';
import { useTinaProjectsList } from '../hooks/useTinaVisualEditing';
import { useTinaPage } from '../hooks/tina/usePage';
import { getProjectsPage } from '../lib/content';
import type { Project } from '../lib/projects';
import { Contact } from '../components/contact/contact';
import { PageLayout } from '../components/ui/page-layout/page-layout';
import { PageHero } from '../components/ui/page-hero/page-hero';
import { Section } from '../components/ui/section/section';
import { ProjectCard } from '../components/ui/project-card/project-card';
import { ProjectsCta } from '../components/projects-cta/projects-cta';

export const ProjectsPage = () => {
  const { data: projects } = useTinaProjectsList();
  const { data: content, tinaField } = useTinaPage('projects.json', getProjectsPage());
  const ctaBackgroundImages = [
    '/uploads/assets/img/home-cta-1.avif',
    '/uploads/assets/img/home-cta-2.avif',
  ];

  return (
    <PageLayout footer={<Contact />}>
      <PageHero
        label={content.heroLabel}
        labelTinaField={tinaField('heroLabel')}
        backgroundImage="/uploads/assets/img/projects-hero.avif"
        title={
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-6xl md:text-8xl lg:text-9xl font-medium tracking-tight leading-[0.95] text-white mb-12"
          >
            <span data-tina-field={tinaField('heroTitleLine1')}>{content.heroTitleLine1}</span> <br />
            <span className="text-gray-500" data-tina-field={tinaField('heroTitleLine2')}>
              {content.heroTitleLine2}<span className="text-vish-accent">.</span>
            </span>
          </motion.h1>
        }
        description={content.heroDescription}
        descriptionTinaField={tinaField('heroDescription')}
      />

      <Section className="mb-32">
        <div className="flex flex-col gap-20 md:gap-40">
          {projects.map((project: Project, index: number) => (
            <div key={project.slug} className="contents">
              <ProjectCard
                project={project}
                index={index}
                caseStudyLabel={content.caseStudyLabel}
                siteLinkLabel={content.siteLinkLabel}
              />
              {(index + 1) % 2 === 0 && index < projects.length - 1 && (
                <ProjectsCta
                  index={Math.floor(index / 2)}
                  backgroundImage={ctaBackgroundImages[Math.floor(index / 2) % ctaBackgroundImages.length]}
                  contained={false}
                />
              )}
            </div>
          ))}
        </div>
      </Section>

    </PageLayout>
  );
};
