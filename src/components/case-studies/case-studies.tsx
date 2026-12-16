'use client';

import { useTinaHome, useTinaProjectsList } from '../../hooks/useTinaVisualEditing';
import type { Project } from '../../lib/projects';
import { ProjectPreview } from '../projects/projects';
import { SectionTitle } from '../ui/section-title/section-title';
import { SnapCarousel } from '../ui/snap-carousel/snap-carousel';

/** A Tina reference: the file path in the build data, the whole document in the editor. */
export type ProjectReference = string | { _sys?: { filename?: string } } | null | undefined;

interface CaseStudiesProps {
  references: ProjectReference[];
  layout?: string;
  label?: string;
  heading?: string;
  description?: string;
  tinaField?: (field: string) => string | undefined;
}

const getFileName = (reference: ProjectReference) =>
  typeof reference === 'string' ? reference.split('/').pop()?.replace(/\.json$/, '') : reference?._sys?.filename;

export const CaseStudies = ({ references, layout, label, heading, description, tinaField }: CaseStudiesProps) => {
  const { data: allProjects } = useTinaProjectsList();
  const { data: home } = useTinaHome();
  const projects = references
    .map((reference) => allProjects.find((project) => project.file === getFileName(reference)))
    .filter((project): project is Project => Boolean(project));

  if (!projects.length) {
    return null;
  }

  const items = projects.map((project) => (
    <li key={project.slug}>
      <ProjectPreview project={project} siteLinkLabel={home.projectsSiteLinkLabel} />
    </li>
  ));

  return (
    <section className="case-studies bg-black px-6 py-20 md:px-12 md:py-28">
      <div className="mx-auto max-w-[1400px] border-t border-white/10 pt-12">
        <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-vish-accent" data-tina-field={tinaField?.('workLabel')}>
          {label}
        </p>
        <SectionTitle size="md" className="mb-4" tinaField={tinaField?.('workHeading')}>
          {heading ?? ''}
        </SectionTitle>
        <p className="mb-10 max-w-2xl font-sans text-base leading-relaxed text-vish-gray md:text-lg" data-tina-field={tinaField?.('workDescription')}>
          {description}
        </p>
        {layout === 'carousel' ? (
          <SnapCarousel labels={projects.map((project) => project.title)}>{items}</SnapCarousel>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">{items}</ul>
        )}
      </div>
    </section>
  );
};
