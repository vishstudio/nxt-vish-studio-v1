export interface Project {
  slug: string;
  /** File name in content/projects, which is how Tina references point to it. */
  file?: string;
  title: string;
  category: string[];
  image: string;
  year: string;
  role?: string;
  order: number;
  description: string;
  fullDescription: string;
  overview: string;
  overviewImage?: string;
  challenge: string;
  challengeImage?: string;
  strategy: string;
  strategyImage?: string;
  solution: string;
  solutionImage?: string;
  gallery: string[];
  featuredOnHome: boolean;
  siteUrl?: string;
  techStack?: string[];
}

interface ProjectJson {
  title: string;
  slug?: string;
  category: string | string[];
  image: string;
  year: string;
  role?: string;
  order?: number;
  description: string;
  fullDescription?: string;
  overview?: string;
  overviewImage?: string;
  challenge?: string;
  challengeImage?: string;
  strategy?: string;
  strategyImage?: string;
  solution?: string;
  solutionImage?: string;
  gallery?: string[];
  featuredOnHome?: boolean;
  siteUrl?: string;
  techStack?: string[];
}

import { projectModules } from "./project-index";

/** A slash typed into the Tina slug field would break the page address. */
export const cleanSlug = (slug?: string) => (slug || "").replace(/^[\s/]+|[\s/]+$/g, "");

export function getProjects(): Project[] {
  return Object.entries(projectModules as Record<string, ProjectJson>)
    .map(([filePath, data]) => ({
      slug: cleanSlug(data.slug) || filePath.split("/").pop()?.replace(".json", "") || "",
      file: filePath.split("/").pop()?.replace(".json", ""),
      title: data.title,
      category: Array.isArray(data.category) ? data.category : [data.category],
      image: data.image,
      year: data.year,
      role: data.role || "",
      order: data.order ?? 999,
      description: data.description,
      fullDescription: data.fullDescription || data.description,
      overview: data.overview || data.fullDescription || data.description,
      overviewImage: data.overviewImage || "",
      challenge: data.challenge || "",
      challengeImage: data.challengeImage || "",
      strategy: data.strategy || "",
      strategyImage: data.strategyImage || "",
      solution: data.solution || "",
      solutionImage: data.solutionImage || "",
      gallery: (data.gallery || []).filter(Boolean) as string[],
      featuredOnHome: data.featuredOnHome ?? false,
      siteUrl: data.siteUrl || "",
      techStack: (data.techStack || []).filter(Boolean) as string[],
    }))
    .sort((a, b) => a.order - b.order);
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}
