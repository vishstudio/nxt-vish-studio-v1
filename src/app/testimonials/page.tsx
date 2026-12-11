import type { Metadata } from 'next';
import { getTestimonialsPage } from '@/src/lib/content';
import { toMetadata } from '@/src/lib/seo';
import { TestimonialsPage } from '@/src/views/TestimonialsPage';

// Hidden page: unlinked, out of the sitemap and noindex. Remove `robots` to restore it.
export const metadata: Metadata = {
  ...toMetadata(getTestimonialsPage().seo),
  robots: { index: false, follow: false },
};

const Testimonials = () => {
  return <TestimonialsPage />;
}

export default Testimonials;
