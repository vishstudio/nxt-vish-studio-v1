/**
 * SEO keyword alignment:
 * - Creative web agency Mauritius
 * - Custom React and Next.js developer
 * - Digital product strategy
 * - Premium UI/UX web systems
 */
import { Navbar } from '../components/navbar/navbar';
import { Hero } from '../components/hero/hero';
import { ServiceCarousel } from '../components/service-carousel/service-carousel';
import { getHomePage } from '../lib/content';
import { RecentProjectStrip } from '../components/recent-project-strip/recent-project-strip';
import { HomeImpact } from '../components/home-impact/home-impact';
import { Team } from '../components/team/team';
import { Services } from '../components/services/services';
import { Process } from '../components/process/process';
import { Projects } from '../components/projects/projects';
import { ProjectsCta } from '../components/projects-cta/projects-cta';
import { Testimonials } from '../components/testimonials/testimonials';
import { Faq } from '../components/faq/faq';
import { Contact } from '../components/contact/contact';
import { ScrollCircular } from '../components/scroll-circular/scroll-circular';

const homePageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'VISH Studio',
  url: 'https://vish.studio',
  areaServed: ['Mauritius', 'Global'],
  slogan: 'We scale brands digitally.',
  description:
    'VISH Studio is a creative technology studio in Mauritius providing social media marketing, SaaS products, websites, website templates, software, mobile apps, branding, and AI integrations globally.',
  keywords: [
    'Social media marketing Mauritius',
    'SaaS product development',
    'Website design and development',
    'AI integrations and automations',
  ],
  serviceType: [
    'Social Media Marketing',
    'SaaS Products',
    'Websites',
    'Website Templates',
    'Softwares',
    'Mobile Apps',
    'Branding',
    'AI Integrations & Automations',
  ],
};

const homeCtaBackgroundImages = [
  '/assets/img/home-cta-1.avif',
  '/assets/img/home-cta-2.avif',
];

export const Home = () => {
  return (
    <>
      <Navbar />
      <ScrollCircular />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageJsonLd) }}
        />
        <p className="sr-only">
          VISH Studio provides social media marketing, SaaS products, websites, website templates, software, mobile apps, branding, and AI integrations and automations.
        </p>
        <Hero />
        <HomeImpact />
        <ServiceCarousel slides={getHomePage().serviceSlides} />
        {/* <Services />
        <RecentProjectStrip /> */}
        <ProjectsCta index={0} backgroundImage={homeCtaBackgroundImages[0]} />
        <Process />
        <Projects />
        <Team />
        <ProjectsCta index={1} backgroundImage={homeCtaBackgroundImages[1]} />
        <Testimonials />
        <Faq />
      </main>
      <Contact />
    </>
  );
};
