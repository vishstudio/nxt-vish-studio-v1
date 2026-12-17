/**
 * SEO keyword alignment:
 * - Creative web agency Mauritius
 * - Custom React and Next.js developer
 * - Digital product strategy
 * - Premium UI/UX web systems
 */
import { Navbar } from '../components/navbar/navbar';
import { Hero } from '../components/hero/hero';
import { HeroFestive } from '../components/hero-festive/hero-festive';
import { PromoBanner } from '../components/promo-banner/promo-banner';
import { ServiceCarousel } from '../components/service-carousel/service-carousel';
import { getServicesPage, getSiteSettings } from '../lib/content';
import { HomeImpact } from '../components/home-impact/home-impact';
import { Team } from '../components/team/team';
import { Process } from '../components/process/process';
import { Projects } from '../components/projects/projects';
import { PopularTemplates } from '../components/popular-templates/popular-templates';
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
      image: 'https://vish.studio/uploads/assets/img/services-hero.jpg',
      description: siteSettings.business.description,
      email: siteSettings.email,
      telephone: siteSettings.phoneLink.replace('tel:', ''),
      address: {
        '@type': 'PostalAddress',
        addressLocality: siteSettings.business.locality,
        addressCountry: siteSettings.business.countryCode,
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
  '/uploads/assets/img/home-cta-1.avif',
  '/uploads/assets/img/home-cta-2.avif',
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
        <p className="sr-only">{siteSettings.business.description}</p>
        {/* One snow layer over both, so flakes fall from the banner to the end of the hero. */}
        <div className="relative">
          <PromoBanner />
          <Hero />
          <HeroFestive />
        </div>
        <HomeImpact />
        <ServiceCarousel />
        <ProjectsCta index={0} backgroundImage={homeCtaBackgroundImages[0]} />
        <Process />
        <Projects />
        <PopularTemplates />
        <Team />
        <ProjectsCta index={1} backgroundImage={homeCtaBackgroundImages[1]} />
        <Testimonials />
        <Faq />
      </main>
      <Contact />
    </>
  );
};
