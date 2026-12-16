import type { Metadata } from 'next';
import { getTemplatesPage } from '@/src/lib/content';
import { toMetadata } from '@/src/lib/seo';
import { TemplatesPage } from '@/src/views/TemplatesPage';

export const metadata: Metadata = toMetadata(getTemplatesPage().seo);

export default TemplatesPage;
