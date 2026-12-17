'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'motion/react';
import type { TeamMember } from '../../lib/content';
import { useTinaSettings } from '../../hooks/useTinaVisualEditing';
import { CarouselProgress } from '../carousel-progress/CarouselProgress';
import { SectionTitle } from '../ui/section-title/section-title';

const desktopTrackPositions = [
  '0%',
  'calc(-25% - 0.375rem)',
] as const;

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

interface TeamProps {
  showTitle?: boolean;
  /** Optional override, e.g. for stories. Defaults to Site Settings → Team. */
  members?: TeamMember[];
}

export const Team = ({ showTitle = true, members }: TeamProps) => {
  const { data: settings, tinaField, rawSiteSettings } = useTinaSettings();
  const rawTeam = rawSiteSettings?.team;
  const rawTinaMembers: any[] | undefined = members ? undefined : rawTeam?.members;
  const sectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeMemberIndex, setActiveMemberIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isCarouselVisible, setIsCarouselVisible] = useState(false);
  const [desktopTrackStep, setDesktopTrackStep] = useState(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const teamData = members ?? settings.team.members ?? [];
  const team = [...teamData].sort((a, b) => a.order - b.order);

  const scrollToMember = (index: number) => {
    const carousel = carouselRef.current;
    const card = carousel?.querySelectorAll<HTMLElement>('[data-team-card]')[index];
    if (!carousel || !card) return;

    carousel.scrollTo({ left: card.offsetLeft - (carousel.clientWidth - card.offsetWidth) / 2, behavior: 'smooth' });
  };

  useEffect(() => {
    const desktopMediaQuery = window.matchMedia('(min-width: 1024px)');
    const mobileMediaQuery = window.matchMedia('(max-width: 767px)');
    const updateViewport = () => {
      setIsDesktop(desktopMediaQuery.matches);
      setIsMobile(mobileMediaQuery.matches);
    };

    updateViewport();
    desktopMediaQuery.addEventListener('change', updateViewport);
    mobileMediaQuery.addEventListener('change', updateViewport);

    return () => {
      desktopMediaQuery.removeEventListener('change', updateViewport);
      mobileMediaQuery.removeEventListener('change', updateViewport);
    };
  }, []);

  useEffect(() => {
    if (!isDesktop) {
      setDesktopTrackStep(0);
      return;
    }

    const updateTrackStep = (progress: number) => {
      const nextStep = progress < 0.5 ? 0 : 1;
      setDesktopTrackStep((currentStep) => currentStep === nextStep ? currentStep : nextStep);
    };

    updateTrackStep(scrollYProgress.get());
    return scrollYProgress.on('change', updateTrackStep);
  }, [isDesktop, scrollYProgress]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!isMobile || !carousel) {
      setIsCarouselVisible(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsCarouselVisible(entry.isIntersecting),
      { threshold: 0.2 },
    );

    observer.observe(carousel);
    return () => observer.disconnect();
  }, [isMobile]);

  useEffect(() => {
    if (
      !isMobile
      || !isCarouselVisible
      || team.length < 2
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const advanceCarousel = () => {
      const carousel = carouselRef.current;
      if (!carousel) return;

      const cards = Array.from(carousel.querySelectorAll<HTMLElement>('[data-team-card]'));
      if (cards.length === 0) return;
      scrollToMember((activeMemberIndex + 1) % cards.length);
    };

    const interval = window.setInterval(advanceCarousel, 5000);
    return () => window.clearInterval(interval);
  }, [activeMemberIndex, isCarouselVisible, isMobile, team.length]);

  // Build a name → raw tina object map so sorting doesn't break index alignment
  const rawByName: Record<string, any> = {};
  if (rawTinaMembers) {
    rawTinaMembers.forEach((m: any) => {
      if (m?.name) rawByName[m.name] = m;
    });
  }

  const handleCarouselScroll = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const cards = Array.from(
      carousel.querySelectorAll<HTMLElement>('[data-team-card]'),
    );
    if (cards.length === 0) return;

    const carouselCenter = carousel.scrollLeft + carousel.clientWidth / 2;
    const closestIndex = cards.reduce((closest, card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const closestCard = cards[closest];
      const closestCenter = closestCard.offsetLeft + closestCard.offsetWidth / 2;

      return Math.abs(cardCenter - carouselCenter) < Math.abs(closestCenter - carouselCenter)
        ? index
        : closest;
    }, 0);

    setActiveMemberIndex(closestIndex);
  };

  return (
    <section
      ref={sectionRef}
      className="team bg-vish-bg px-6 pb-36 pt-24 text-white md:px-12 md:py-32 lg:h-[170vh] lg:py-0"
      id="team"
    >
      <div className="mx-auto max-w-[1400px] lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:flex-col lg:justify-center">
        {showTitle && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12 md:mb-20 lg:mb-16"
          >
            <SectionTitle className="mb-6" tinaField={rawTeam ? tinaField(rawTeam, 'heading') : undefined}>
              {settings.team.heading}
            </SectionTitle>
            <p
              className="max-w-2xl font-sans text-xl leading-relaxed text-gray-400 md:text-2xl"
              data-tina-field={rawTeam ? tinaField(rawTeam, 'description') : undefined}
            >
              {settings.team.description}
            </p>
          </motion.div>
        )}

        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="overflow-x-auto pb-5 [scrollbar-width:none] lg:overflow-hidden lg:pb-0 [&::-webkit-scrollbar]:hidden"
          aria-label="Team members"
        >
          <motion.div
            className="flex snap-x snap-mandatory gap-6 lg:w-[calc(133.333334%+0.5rem)] lg:snap-none"
            animate={{ x: isDesktop ? desktopTrackPositions[desktopTrackStep] : 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            {team.map((member: TeamMember, index: number) => {
              const rawMember = rawByName[member.name];

              return (
                <motion.article
                  key={member.name}
                  data-team-card
                  initial={{ opacity: 0, x: 36 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.6, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="group min-w-[78%] snap-center text-left md:min-w-[48%] lg:w-[calc((100%-4.5rem)/4)] lg:min-w-0"
                >
                  <div
                    className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-white/10 bg-vish-subtle shadow-2xl shadow-black/40"
                    data-tina-field={rawMember ? tinaField(rawMember, 'image') : undefined}
                  >
                    <div className="absolute inset-0 flex items-center justify-center bg-vish-subtle">
                      <span className="font-display text-7xl font-medium text-white/10">
                        {getInitials(member.name)}
                      </span>
                    </div>
                    <img
                      src={member.image}
                      alt={member.name}
                      className="relative h-full w-full object-cover grayscale transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                      loading={index < 3 ? 'eager' : 'lazy'}
                    />
                    <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-black/65 px-5 py-5 shadow-xl shadow-black/30 backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:px-6 sm:py-6">
                      <div className="flex items-start justify-between gap-4">
                        <p
                          className="font-mono text-[0.4rem] md:text-[0.65rem] uppercase leading-relaxed tracking-[0.14em] text-vish-accent"
                          data-tina-field={rawMember ? tinaField(rawMember, 'role') : undefined}
                        >
                          {member.role}
                        </p>
                        <span className="font-mono text-xs tracking-[0.16em] text-white/35" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3
                        className="mt-3 font-display text-xl font-medium leading-tight text-white md:text-3xl"
                        data-tina-field={rawMember ? tinaField(rawMember, 'name') : undefined}
                      >
                        {member.name}
                        <span className="text-vish-accent">.</span>
                      </h3>
                      <span className="mt-5 hidden md:block h-px w-10 bg-vish-accent" aria-hidden="true" />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </div>

        <CarouselProgress
          count={team.length}
          activeIndex={activeMemberIndex}
          onSelect={scrollToMember}
          getLabel={(index) => `Show ${team[index].name}`}
          className="mt-6 lg:hidden"
        />
      </div>
    </section>
  );
};
