import type { Metadata } from 'next';
import { getBusinessAppsPage } from '@/src/lib/content';
import { toMetadata } from '@/src/lib/seo';
import { BusinessAppsPage } from '@/src/views/BusinessAppsPage';

export const metadata: Metadata = toMetadata(getBusinessAppsPage().seo);

const BusinessApps = () => {
  return <BusinessAppsPage />;
}

export default BusinessApps;
