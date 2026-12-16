import type { Metadata } from 'next';
import { getServicePage } from '@/src/lib/content';
import { toMetadata } from '@/src/lib/seo';
import { ServiceLandingPage } from '@/src/views/ServiceLandingPage';

export const metadata: Metadata = toMetadata(getServicePage('ai-automations').seo);

const AiAutomations = () => <ServiceLandingPage slug="ai-automations" />;

export default AiAutomations;
