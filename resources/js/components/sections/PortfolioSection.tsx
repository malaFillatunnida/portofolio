import { useCallback, useMemo, useRef, useState } from 'react';
import type { FC, KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { usePinnedSection } from '../../motion/usePinnedSection';
import { GlassPanel } from '../ui/GlassPanel';
import { SectionHeading } from '../ui/SectionHeading';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

interface PortfolioProject {
  slug: string;
  title: string;
  category: string;
  summary: string;
  cover: string;
  tags: string[];
  status?: string;
}

const FALLBACK_PROJECTS: PortfolioProject[] = [
  {
    slug: 'duitai',
    title: 'DuitAI',
    category: 'AI & Product Design',
    summary:
      'AI-powered personal finance assistant with natural expense tracking and clear visual insights.',
    cover: '/assets/porto/Thumbnail_03_DuitAI.jpg',
    tags: ['React', 'TypeScript', 'AI'],
    status: 'published',
  },
  {
    slug: 'portal-kelurahan-wonolopo',
    title: 'Portal Kelurahan Wonolopo',
    category: 'Web Development',
    summary:
      'Public information portal and digital identity platform designed for community accessibility.',
    cover: '/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg',
    tags: ['Web App', 'UI/UX', 'Performance'],
    status: 'published',
  },
  {
    slug: 'kota-lama-semarang',
    title: 'Kota Lama Semarang',
    category: 'Cultural Storytelling',
    summary:
      'Interactive heritage showcase highlighting architectural landmarks with editorial visual pacing.',
    cover: '/assets/porto/Thumbnail_02_Kota_Lama_Semarang.jpg',
    tags: ['Editorial', 'Motion', 'Frontend'],
    status: 'published',
  },
  {
    slug: 'pt-gumelar-enterprise',
    title: 'PT Gumelar Enterprise',
    category: 'Corporate Web',
    summary:
      'Modern corporate web presence engineered for credibility, clarity, and fast lead conversion.',
    cover: '/assets/porto/Thumbnail_04_PT_Gumelar_Enterprise.jpg',
    tags: ['React', 'Tailwind', 'Branding'],
    status: 'published',
  },
];

export const PortfolioSection: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale, data } = usePortfolioStore();
  const navigate = useNavigate();
  const isId = locale === 'id';

  const projects: PortfolioProject[] = useMemo(() => {
    const raw = data?.projects ?? [];
    if (raw.length > 0) {
      return raw.map((p, idx) => ({
        slug: p.slug?.[locale] || p.slug?.en || p.id || `project-${idx + 1}`,
        title: p.title?.[locale] || p.title?.en || 'Untitled Project',
        category: p.category?.[locale] || p.category?.en || 'Web Development',
        summary: p.summary?.[locale] || p.summary?.en || p.description?.[locale] || p.description?.en || '',
        cover:
          p.cover ||
          FALLBACK_PROJECTS[idx % FALLBACK_PROJECTS.length].cover,
        tags: Array.isArray(p.tags) ? p.tags : [],
        status: p.status,
      }));
    }
    return FALLBACK_PROJECTS;
  }, [data?.projects, locale]);

  const [activeIndex, setActiveIndex] = useState(0);
  const total = projects.length;
  usePinnedSection(sectionRef, { end: '+=60%', deps: [total] });

  // Section-level motion: SplitText heading reveal + entrance for non-pin
  // controls row (prev/next buttons, counter, progress bar).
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

      // Konpo-style scroll-driven panel scale-in: the main project panel is
      // "pulled toward the camera" (scale 0.72 -> 1, y 12% -> 0, rotateX 8 -> 0)
      // inside the pinned/sticky section as it scrolls into view. Desktop only.
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        const stage = section.querySelector<HTMLElement>('.portfolio-focus-stage');
        if (!stage) return;
        gsap.fromTo(
          stage,
          {
            scale: 0.72,
            yPercent: 12,
            rotateX: 8,
            opacity: 0.85,
            transformOrigin: '50% 58%',
            transformPerspective: 1400,
          },
          {
            scale: 1,
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 88%',
              end: 'top 28%',
              scrub: 0.6,
            },
          }
        );
      });

      return () => {
        split?.revert();
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const getOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const formatCounter = (num: number) => String(num).padStart(2, '0');
  const progressPercent = total > 0 ? ((activeIndex + 1) / total) * 100 : 0;
  const activeProject = projects[activeIndex];

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative z-10 py-20 md:py-28 scroll-mt-24 overflow-hidden"
    >
      <div className="mx-auto w-[min(100%-32px,1320px)]">
        <div className="pin-header">
          <SectionHeading
          eyebrow={isId ? 'Portofolio Pilihan' : 'Popular Portfolio'}
          title={
            isId
              ? 'Proyek Pilihan dari Perjalanan Saya.'
              : 'Selected Projects from My Journey.'
          }
          accentWord={isId ? 'Perjalanan Saya.' : 'My Journey.'}
          subtitle={
            isId
              ? 'Kumpulan karya pilihan di bidang pengembangan web, desain produk, dan inovasi kreatif.'
              : 'A collection of selected work in web development, product design, and creative innovation.'
          }
          action={
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.68)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F4F5FA] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(137,117,255,0.45)] hover:bg-[rgba(137,117,255,0.16)] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation"
            >
              <span>{isId ? 'Lihat Semua Proyek' : 'View All Projects'}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          }
        />
        </div>

        {/* 3D Cover-Flow Carousel */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={isId ? 'Karosel proyek pilihan' : 'Selected projects carousel'}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="pin-card mt-12 outline-none focus-visible:ring-2 focus-visible:ring-[#8975FF]/60 rounded-3xl"
        >
          {/* Desktop 3D Perspective Stage */}
          <div className="portfolio-focus-stage hidden md:flex relative h-[470px] lg:h-[510px] items-center justify-center [perspective:1400px]">
            {projects.map((project, idx) => {
              const offset = getOffset(idx);
              const absOffset = Math.abs(offset);
              const isCenter = offset === 0;
              const isVisible = absOffset <= 1;

              if (!isVisible && total > 3) return null;

              const translateX = offset * 340;
              const rotateY = offset === 0 ? 0 : offset < 0 ? 14 : -14;
              const scale = isCenter ? 1 : 0.85;
              const opacity = isCenter ? 1 : 0.58;
              const zIndex = isCenter ? 30 : 20 - absOffset;

              return (
                <motion.div
                  key={project.slug}
                  animate={{
                    x: translateX,
                    scale,
                    opacity: isVisible ? opacity : 0,
                    rotateY,
                    zIndex,
                  }}
                  transition={{
                    duration: 0.48,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    transformStyle: 'preserve-3d',
                    position: 'absolute',
                  }}
                  className="w-[min(90vw,560px)] lg:w-[620px]"
                >
                  <GlassPanel
                    hoverable={isCenter}
                    onClick={() => {
                      if (isCenter) {
                        navigate(`/projects/${project.slug}`);
                      } else {
                        setActiveIndex(idx);
                      }
                    }}
                    role="button"
                    tabIndex={isCenter ? 0 : -1}
                    onKeyDown={(e) => {
                      if (isCenter && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        navigate(`/projects/${project.slug}`);
                      }
                    }}
                    aria-label={
                      isCenter
                        ? `${project.title} — ${
                            isId ? 'Buka detail proyek' : 'Open project details'
                          }`
                        : `${project.title} — ${
                            isId ? 'Pilih proyek' : 'Focus project'
                          }`
                    }
                    className={`group cursor-pointer p-3.5 transition-shadow ${
                      isCenter
                        ? 'shadow-[0_28px_90px_rgba(0,0,0,0.6),0_0_48px_rgba(126,111,255,0.16)]'
                        : 'pointer-events-auto'
                    }`}
                  >
                    {/* Cover */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-[#12141C]">
                      <img
                        src={project.cover}
                        alt={project.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090D]/60 via-transparent to-transparent"
                      />
                    </div>

                    {/* Details */}
                    <div
                      aria-hidden={!isCenter}
                      className={`mt-4 px-2 pb-2 flex items-end justify-between gap-4 transition-opacity duration-300 ${
                        isCenter ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="mb-1.5 flex items-center gap-2">
                          <span className="rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(25,28,39,0.75)] px-2.5 py-0.5 text-[10px] font-medium text-[#A99BFF]">
                            {project.category}
                          </span>
                          {(project.status === 'concept' ||
                            project.status === 'in-progress') && (
                            <span className="rounded-full border border-[#8975FF]/40 bg-[#8975FF]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#A99BFF]">
                              {project.status === 'concept'
                                ? 'Concept'
                                : 'In Progress'}
                            </span>
                          )}
                        </div>
                        <h3 className="truncate text-xl font-bold tracking-tight text-[#F4F5FA]">
                          {project.title}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-sm text-[#A5A9B7]">
                          {project.summary}
                        </p>
                      </div>

                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(255,255,255,0.04)] text-[#F4F5FA] transition-all duration-200 group-hover:border-[#8975FF]/60 group-hover:bg-[#8975FF]/20">
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </GlassPanel>
                </motion.div>
              );
            })}
          </div>

          {/* Mobile Swipeable Flat Card */}
          <div className="md:hidden">
            {activeProject && (
              <motion.div
                key={activeProject.slug}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={(_event, info) => {
                  if (info.offset.x < -50) {
                    goNext();
                  } else if (info.offset.x > 50) {
                    goPrev();
                  }
                }}
                initial={{ opacity: 0.5, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <GlassPanel className="p-3">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-[#12141C]">
                    <img
                      src={activeProject.cover}
                      alt={activeProject.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full border border-[rgba(235,239,255,0.18)] bg-[rgba(12,14,22,0.8)] px-3 py-1 text-[11px] font-medium text-[#F4F5FA] backdrop-blur-md">
                      {activeProject.category}
                    </span>
                  </div>

                  <div className="mt-4 px-1.5 pb-1.5">
                    <h3 className="text-lg font-bold tracking-tight text-[#F4F5FA]">
                      {activeProject.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#A5A9B7]">
                      {activeProject.summary}
                    </p>
                    <Link
                      to={`/projects/${activeProject.slug}`}
                      className="group mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#A99BFF] transition-colors hover:text-[#F4F5FA] touch-manipulation"
                    >
                      <span className="relative">
                        {isId ? 'Lihat Detail Proyek' : 'View Project Details'}
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100"
                        />
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                </GlassPanel>
              </motion.div>
            )}
          </div>

          {/* Controls: Prev/Next + 01/04 Counter + Progress Bar */}
          <div className="reveal-item mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={goPrev}
                aria-label={isId ? 'Proyek sebelumnya' : 'Previous project'}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.72)] text-[#F4F5FA] backdrop-blur-md transition-all duration-200 hover:border-[rgba(137,117,255,0.5)] hover:bg-[rgba(137,117,255,0.16)] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={isId ? 'Proyek berikutnya' : 'Next project'}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.72)] text-[#F4F5FA] backdrop-blur-md transition-all duration-200 hover:border-[rgba(137,117,255,0.5)] hover:bg-[rgba(137,117,255,0.16)] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-4 flex-1 sm:max-w-xs">
              <span className="font-mono text-xs tracking-widest text-[#A5A9B7] shrink-0">
                <span className="text-[#F4F5FA] font-semibold">
                  {formatCounter(activeIndex + 1)}
                </span>
                <span className="mx-1 text-[#737989]">/</span>
                <span>{formatCounter(total)}</span>
              </span>

              <div className="h-1 flex-1 overflow-hidden rounded-full bg-[rgba(235,239,255,0.10)]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#8975FF] via-[#668BFF] to-[#8ACBFF]"
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PortfolioSection;
