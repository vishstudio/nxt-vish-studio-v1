import type { MetadataRoute } from 'next';
import { getProjects } from '@/src/lib/projects';

const siteUrl = 'https://vish.studio';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // Trailing slashes match the canonical URLs (`trailingSlash: true`), so Google
  // never has to follow a redirect. /testimonials is hidden and left out on purpose.
  const pages: Array<{ path: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }> = [
    { path: '/', priority: 1, changeFrequency: 'weekly' },
    { path: '/services/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/services/websites/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/services/branding/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/services/social-media-marketing/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/services/mobile-apps/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/services/ai-automations/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/services/saas-products/', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/services/softwares/', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/services/templates/', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/projects/', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/business-apps/', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/pricing/', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/about/', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/faq/', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/book-call/', priority: 0.7, changeFrequency: 'yearly' },
    { path: '/start-project/', priority: 0.6, changeFrequency: 'yearly' },
    { path: '/walkthrough/', priority: 0.4, changeFrequency: 'yearly' },
    { path: '/privacy/', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/terms/', priority: 0.3, changeFrequency: 'yearly' },
  ];

  const routes = pages.map(({ path, priority, changeFrequency }) => ({
    url: `${siteUrl}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  })) satisfies MetadataRoute.Sitemap;

  const projectRoutes = getProjects().map((project) => ({
    url: `${siteUrl}/project/${project.slug}/`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...routes, ...projectRoutes];
}
