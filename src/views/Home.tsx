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
import { getHomePage, getServicesPage, getSiteSettings } from '../lib/content';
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

const siteSettings = getSiteSettings();
const serviceCatalogue = getServicesPage().categories;

const homePageJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://vish.studio/#website',
      url: 'https://vish.studio/',
      name: 'VISH Studio',
      inLanguage: 'en',
    },
    {
      '@type': ['ProfessionalService', 'LocalBusiness'],
      '@id': 'https://vish.studio/#organization',
      name: 'VISH Studio',
      url: 'https://vish.studio/',
      logo: 'https://vish.studio/assets/icon.svg',
      image: 'https://vish.studio/assets/img/services-hero.jpg',
      slogan: 'We scale brands digitally.',
      description:
        'VISH Studio is a creative and digital agency in Mauritius providing websites, branding, social media marketing, mobile apps, SaaS products, software, and AI integrations and automations.',
      email: siteSettings.email,
      telephone: '+230 5709 9969',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Grand Gaube',
        addressCountry: 'MU',
      },
      areaServed: [
        { '@type': 'Country', name: 'Mauritius' },
        { '@type': 'Place', name: 'Worldwide' },
      ],
      sameAs: siteSettings.socials.map((social) => social.url.split('?')[0]),
      knowsAbout: [
        'Creative agency',
        'Digital services',
        'Web design and development',
        'Branding',
        'Social media marketing',
        'Mobile app development',
        'SaaS development',
        'AI automation',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Digital services in Mauritius',
        itemListElement: serviceCatalogue.map((service) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: service.category,
            description: service.description,
            provider: { '@id': 'https://vish.studio/#organization' },
            areaServed: 'Mauritius',
          },
        })),
      },
    },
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
          VISH Studio is a creative and digital agency in Mauritius providing websites, branding, social media marketing, mobile apps, SaaS products, software, and AI integrations and automations.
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
