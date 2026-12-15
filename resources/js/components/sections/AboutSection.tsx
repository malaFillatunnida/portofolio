import { useMemo, useRef } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { usePinnedSection } from '../../motion/usePinnedSection';
import {
  Award,
  ArrowUpRight,
  Code2,
  Compass,
  Cpu,
  Gauge,
  Globe,
  Layers,
  Layout,
  Palette,
  Sparkles,
  Terminal,
  type LucideIcon,
} from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { pickLocale } from '../../lib/localize';
import { GlassPanel } from '../ui/GlassPanel';
import { SectionHeading } from '../ui/SectionHeading';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const SKILL_ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Layout,
  Palette,
  Sparkles,
  Gauge,
  Compass,
  Cpu,
  Layers,
  Terminal,
  Globe,
};

export const AboutSection: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale, data } = usePortfolioStore();
  const isId = locale === 'id';
  usePinnedSection(sectionRef, { end: '+=55%' });

  // Section-level motion: SplitText heading reveal + staggered entrance for
  // non-pin items (value labels, tech chips, certificate row).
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

      const heading = section.querySelector<HTMLElement>('.pin-header h2');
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

  const capabilities = useMemo(() => {
    const groups = [...(data?.skillGroups ?? [])].sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0)
    );
    const isOdd = groups.length % 2 === 1;
    return groups.map((group, idx) => ({
      id: group.id,
      icon: SKILL_ICON_MAP[group.icon] ?? Code2,
      title: pickLocale(group.title, locale),
      description: pickLocale(group.description, locale),
      skills: (group.skills ?? []).map((s) => s.name).filter(Boolean),
      span: isOdd && idx === 0 ? 'sm:col-span-2' : '',
    }));
  }, [data?.skillGroups, locale]);

  const techStack = useMemo(() => {
    const seen = new Set<string>();
    const items: string[] = [];
    for (const group of data?.skillGroups ?? []) {
      for (const skill of group.skills ?? []) {
        const name = skill.name?.trim();
        if (name && !seen.has(name)) {
          seen.add(name);
          items.push(name);
        }
      }
    }
    return items;
  }, [data?.skillGroups]);

  const valueLabels = isId
    ? ['Design-minded', 'Detail-focused', 'Always learning']
    : ['Design-minded', 'Detail-focused', 'Always learning'];

  const featuredCertificates = useMemo(() => {
    const certs = data?.certificates ?? [];
    const featured = certs.filter((c) => c.featured);
    return (featured.length > 0 ? featured : certs).slice(0, 3);
  }, [data?.certificates]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 py-20 md:py-28 scroll-mt-24"
    >
      <div className="mx-auto w-[min(100%-32px,1320px)]">
        <div className="pin-header">
          <SectionHeading
            eyebrow={isId ? 'Tentang Apa yang Saya Kerjakan' : 'A little about what I do'}
            title={
              isId
                ? 'Mengubah ide menjadi pengalaman digital.'
                : 'Turning ideas into digital experiences.'
            }
            accentWord={isId ? 'pengalaman digital.' : 'digital experiences.'}
          />
        </div>

        {/* Split Layout: Left Narrative + Right Capabilities Bento */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="pin-card lg:col-span-5 flex flex-col gap-7">
            <div className="space-y-4 text-base sm:text-[17px] leading-[1.7] text-[#A1A8B8]">
              <p>
                {isId
                  ? 'Di Fills Code, setiap antarmuka dimulai dari pemahaman masalah yang nyata—lalu diterjemahkan menjadi sistem desain yang rapi dan kode frontend yang cepat.'
                  : 'At Fills Code, every interface starts with understanding the real problem—then translating it into a cohesive design system and fast, maintainable frontend code.'}
              </p>
              <p>
                {isId
                  ? 'Fokus utama kami adalah keseimbangan antara estetika editorial gelap, kejelasan informasi, dan micro-interaction yang terasa alami di desktop maupun mobile.'
                  : 'The focus is balancing dark editorial aesthetics, clear information hierarchy, and micro-interactions that feel natural on both desktop and mobile.'}
              </p>
            </div>

            {/* Value labels */}
            <div className="reveal-item flex flex-wrap gap-2.5">
              {valueLabels.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-[rgba(137,117,255,0.28)] bg-[rgba(137,117,255,0.10)] px-3.5 py-1.5 text-xs font-medium text-[#F4F5FA] transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98] touch-manipulation"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A99BFF]" />
                  {label}
                </span>
              ))}
            </div>

            {/* Tech stack chips */}
            <div className="reveal-item">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
                {isId ? 'Teknologi Utama' : 'Core Stack'}
              </p>
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-xl border border-[rgba(235,239,255,0.12)] bg-[rgba(20,22,31,0.58)] px-3 py-1.5 text-xs font-medium text-[#A1A8B8] transition-all duration-200 hover:-translate-y-1 hover:border-[rgba(137,117,255,0.38)] hover:text-[#F4F5FA] active:scale-[0.98] touch-manipulation"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Capabilities Bento Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.id}
                  className={`pin-card ${cap.span}`}
                >
                  <GlassPanel
                    hoverable
                    className="group h-full p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(235,239,255,0.14)] bg-gradient-to-br from-[#8975FF]/20 via-[#668BFF]/10 to-transparent text-[#A99BFF] transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[11px] text-[#9CA3AF]">
                        0{idx + 1}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-[#F4F5FA]">
                        {cap.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#A1A8B8]">
                        {cap.description}
                      </p>
                      {cap.skills.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {cap.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-lg border border-[rgba(235,239,255,0.1)] bg-[rgba(255,255,255,0.03)] px-2.5 py-0.5 text-[11px] font-medium text-[#A1A8B8]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </GlassPanel>
                </div>
              );
            })}
          </div>
        </div>

        {/* Featured Certificates Strip linking to /certificates */}
        <div className="pin-card mt-12">
          <GlassPanel
            variant="subtle"
            className="px-6 py-6 sm:px-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex items-start sm:items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[rgba(137,117,255,0.3)] bg-[rgba(137,117,255,0.14)] text-[#A99BFF]">
                <Award className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A99BFF]">
                  {isId ? 'Sertifikasi Pilihan' : 'Featured Certificates'}
                </p>
                <p className="mt-0.5 text-sm sm:text-base font-medium text-[#F4F5FA]">
                  {featuredCertificates.length > 0
                    ? featuredCertificates
                        .map((c) => c.title?.[locale] || c.title?.en)
                        .filter(Boolean)
                        .join(' · ')
                    : isId
                    ? 'Kredensial terverifikasi dalam pengembangan web & desain antarmuka.'
                    : 'Verified credentials in modern web engineering & interface design.'}
                </p>
              </div>
            </div>

            <Link
              to="/certificates"
              className="group inline-flex shrink-0 items-center gap-2 self-start lg:self-auto rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.72)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F4F5FA] transition-all duration-200 hover:-translate-y-1 hover:border-[rgba(137,117,255,0.45)] hover:bg-[rgba(137,117,255,0.16)] active:scale-[0.98] touch-manipulation"
            >
              <span>
                {isId ? 'Lihat Semua Sertifikat' : 'View Certificates'}
              </span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </GlassPanel>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
