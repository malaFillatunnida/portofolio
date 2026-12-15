import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { Globe, Sparkles, Users, Code2, ExternalLink } from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { usePinnedSection } from '../../motion/usePinnedSection';
import { pickLocale } from '../../lib/localize';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

function renderSocialIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes('git')) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.56v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    );
  }
  if (lower.includes('link')) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    );
  }
  if (lower.includes('insta')) return <ExternalLink className="h-4 w-4" />;
  if (lower.includes('dev') || lower.includes('code')) return <Code2 className="h-4 w-4" />;
  return <Globe className="h-4 w-4" />;
}

const CursiveSignature: React.FC<{ name: string }> = ({ name }) => {
  const isFills = name.toLowerCase().includes('fills');
  return (
    <svg
      viewBox="0 0 120 36"
      className="h-7 w-24 text-[#A99BFF]/80"
      fill="none"
      aria-hidden="true"
    >
      {isFills ? (
        <path
          d="M8 26 C 14 8, 22 6, 18 24 C 24 14, 30 16, 32 22 C 36 12, 42 10, 40 24 C 46 16, 52 14, 54 22 C 60 18, 72 20, 96 17"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M10 24 C 18 6, 26 28, 34 14 C 38 18, 42 24, 48 16 C 54 22, 60 12, 66 22 C 74 18, 86 19, 104 15"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const TeamSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { data, locale } = usePortfolioStore();
  const rawTeam = data.team ?? [];

  const defaultTeam = [
    {
      id: 'fills',
      name: 'Fills',
      role: { en: 'Frontend Developer', id: 'Frontend Developer' },
      bio: {
        en: 'Crafts fluid interfaces, motion choreography, and responsive design systems.',
        id: 'Merancang antarmuka responsif, animasi halus, dan sistem desain modern.',
      },
      portrait: '/assets/image/fills.webp',
      socials: [
        { label: 'GitHub', href: 'https://github.com' },
        { label: 'LinkedIn', href: 'https://linkedin.com' },
      ],
    },
    {
      id: 'saxs',
      name: 'Saxs',
      role: { en: 'Fullstack Developer', id: 'Fullstack Developer' },
      bio: {
        en: 'Architects resilient backends, APIs, and scalable web applications.',
        id: 'Membangun arsitektur backend tangguh, API, dan aplikasi web yang skalabel.',
      },
      portrait: '/assets/image/saxs.webp',
      socials: [
        { label: 'GitHub', href: 'https://github.com' },
        { label: 'LinkedIn', href: 'https://linkedin.com' },
      ],
    },
  ];

  const members = rawTeam.length >= 2 ? rawTeam.slice(0, 2) : defaultTeam;
  usePinnedSection(sectionRef, { end: '+=60%', deps: [members.length] });

  // Section-level motion: SplitText heading reveal + entrance for the
  // non-pin stats pill and "growing together" badge.
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const revealItems = gsap.utils.toArray<HTMLElement>('.reveal-item', section);

      if (prefersReducedMotion) {
        gsap.set(revealItems, { opacity: 1, y: 0 });
        return;
      }

      const heading = section.querySelector<HTMLElement>('#team-heading');
      let split: SplitText | null = null;
      if (heading) {
        split = new SplitText(heading, { type: 'words' });
        gsap.from(split.words, {
          yPercent: 100,
          opacity: 0,
          stagger: 0.04,
          ease: 'power3.out',
          duration: 0.7,
          scrollTrigger: { trigger: heading, start: 'top 80%', once: true },
        });
      }

      if (revealItems.length > 0) {
        gsap.from(revealItems, {
          opacity: 0,
          y: 22,
          stagger: 0.05,
          ease: 'power3.out',
          duration: 0.6,
          scrollTrigger: { trigger: section, start: 'top 80%', once: true },
        });
      }

      return () => {
        split?.revert();
      };
    },
    { scope: sectionRef }
  );

  const copy =
    locale === 'id'
      ? {
          eyebrow: 'Tim Kami',
          headingStart: 'Kenali ',
          headingAccent: 'Tim Kami.',
          subcopy:
            'Dua builder di balik Fills Code yang menggabungkan ketajaman desain antarmuka dengan arsitektur web yang solid.',
          badge: 'Tumbuh bersama',
          stats: [
            { value: '2', label: 'Core Builders' },
            { value: 'ID · EN', label: 'Dwibahasa' },
            { value: '100%', label: 'Custom Craft' },
          ],
        }
      : {
          eyebrow: 'Our Team',
          headingStart: 'Meet Our ',
          headingAccent: 'Team.',
          subcopy:
            'Two core builders behind Fills Code, combining thoughtful interface craft with resilient fullstack engineering.',
          badge: 'Growing together',
          stats: [
            { value: '2', label: 'Core Builders' },
            { value: 'ID · EN', label: 'Bilingual' },
            { value: '100%', label: 'Custom Craft' },
          ],
        };

  return (
    <section
      id="team"
      ref={sectionRef}
      aria-labelledby="team-heading"
      className="relative py-20 sm:py-24 lg:py-28 scroll-mt-24 overflow-hidden"
    >
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute right-1/4 top-1/2 -translate-y-1/2 h-[460px] w-[460px] rounded-full opacity-20 blur-[140px]"
        style={{
          background: 'radial-gradient(circle, rgba(102, 139, 255, 0.38), rgba(137, 117, 255, 0.14) 60%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="pin-header lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#A99BFF]">
              <Users className="h-3.5 w-3.5" />
              <span>{copy.eyebrow}</span>
            </div>

            <h2
              id="team-heading"
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.03] text-[#F4F5FA]"
            >
              {copy.headingStart}
              <span className="italic font-serif font-normal text-gradient">
                {copy.headingAccent}
              </span>
            </h2>

            <p className="max-w-md text-base sm:text-lg text-[#A1A8B8] leading-relaxed">
              {copy.subcopy}
            </p>

            {/* 3-Column Stats Pill */}
            <div className="reveal-item inline-grid grid-cols-3 divide-x divide-white/12 rounded-2xl glass-panel px-2 py-3.5 sm:px-4">
              {copy.stats.map((stat) => (
                <div key={stat.label} className="px-3 sm:px-5 text-center">
                  <div className="text-lg sm:text-xl font-bold tracking-tight text-[#F4F5FA]">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-[11px] uppercase tracking-[0.1em] text-[#9CA3AF]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Growing together badge */}
            <div className="reveal-item">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#8975FF]/30 bg-[#8975FF]/10 px-4 py-2 text-xs font-medium text-[#A99BFF] transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98] touch-manipulation">
                <Sparkles className="h-3.5 w-3.5" />
                {copy.badge}
              </span>
            </div>
          </div>

          {/* Right Column: Dual Portraits + Orbital Ring */}
          <div className="lg:col-span-7 relative">
            {/* Sweeping Orbital Ring (Desktop/Tablet) */}
            <svg
              viewBox="0 0 700 320"
              className="pointer-events-none hidden sm:block absolute -inset-x-6 top-1/2 -translate-y-1/2 w-[calc(100%+3rem)] h-auto opacity-60"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="team-orbit-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8975FF" stopOpacity="0.05" />
                  <stop offset="35%" stopColor="#8975FF" stopOpacity="0.55" />
                  <stop offset="65%" stopColor="#668BFF" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#8ACBFF" stopOpacity="0.05" />
                </linearGradient>
              </defs>
              <ellipse
                cx="350"
                cy="160"
                rx="330"
                ry="88"
                transform="rotate(-9 350 160)"
                stroke="url(#team-orbit-grad)"
                strokeWidth="1.25"
                strokeDasharray="6 6"
              />
              <circle cx="96" cy="196" r="4" fill="#8975FF" />
              <circle cx="604" cy="124" r="4" fill="#8ACBFF" />
            </svg>

            <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-5 items-stretch">
              {members.map((member, idx) => {
                const isFirst = idx === 0;
                const fallbackPng = isFirst ? '/assets/image/fills.png' : '/assets/image/saxs.png';
                const rawSrc =
                  member.portrait ||
                  (isFirst ? '/assets/image/fills.webp' : '/assets/image/saxs.webp');
                const portraitSrc = rawSrc.endsWith('.png')
                  ? rawSrc.replace(/\.png$/, '.webp')
                  : rawSrc;
                const roleText = pickLocale(member.role, locale);
                const bioText = pickLocale(member.bio, locale);
                const socials: { label: string; href: string }[] = member.socials || [];

                return (
                  <article
                    key={member.id || member.name}
                    className={`pin-card group relative flex flex-col rounded-[28px] glass-panel overflow-hidden border border-white/15 transition-colors hover:border-[#8975FF]/40 ${
                      !isFirst ? 'sm:mt-8' : ''
                    }`}
                  >
                    {/* Portrait Frame */}
                    <div className="relative aspect-[4/4.6] w-full overflow-hidden bg-gradient-to-b from-[#161925] to-[#0B0C12]">
                      <img
                        src={portraitSrc}
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallback) {
                            img.dataset.fallback = '1';
                            img.src = fallbackPng;
                          }
                        }}
                        alt={`${member.name} — ${roleText}`}
                        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                        loading="eager"
                        decoding="async"
                      />
                      {/* Bottom vignette for card readability */}
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0D0F16] via-[#0D0F16]/60 to-transparent"
                        aria-hidden="true"
                      />
                    </div>

                    {/* Floating / Attached Glass Profile Card */}
                    <div className="relative -mt-10 mx-3 mb-3 rounded-[22px] border border-white/15 bg-[#12141C]/85 p-5 backdrop-blur-xl shadow-xl">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-xl font-bold tracking-tight text-[#F4F5FA]">
                            {member.name}
                          </h3>
                          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#A99BFF] mt-0.5">
                            {roleText}
                          </p>
                        </div>
                        <CursiveSignature name={member.name} />
                      </div>

                      {bioText && (
                        <p className="mt-3 text-sm text-[#A1A8B8] leading-relaxed line-clamp-2">
                          {bioText}
                        </p>
                      )}

                      {socials.length > 0 && (
                        <div className="mt-4 flex items-center gap-2 pt-3 border-t border-white/10">
                          {socials.map((soc) => (
                            <a
                              key={soc.label}
                              href={soc.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${member.name} on ${soc.label}`}
                              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#A1A8B8] transition-all hover:-translate-y-0.5 hover:border-[#8975FF]/50 hover:text-[#F4F5FA]"
                            >
                              {renderSocialIcon(soc.label)}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
