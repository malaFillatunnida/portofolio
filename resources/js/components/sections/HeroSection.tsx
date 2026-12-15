import { useMemo, useRef } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Layers,
  Sparkles,
} from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { motionTokens } from '../../motion/animationTokens';
import { GlassPanel } from '../ui/GlassPanel';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const FALLBACK_THUMBS = [
  {
    slug: 'duitai',
    title: 'DuitAI',
    cover: '/assets/porto/Thumbnail_03_DuitAI.jpg',
    category: 'AI Finance',
  },
  {
    slug: 'portal-kelurahan-wonolopo',
    title: 'Wonolopo Portal',
    cover: '/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg',
    category: 'Gov & Web',
  },
  {
    slug: 'kota-lama-semarang',
    title: 'Kota Lama Semarang',
    cover: '/assets/porto/Thumbnail_02_Kota_Lama_Semarang.jpg',
    category: 'Cultural Web',
  },
];

// Kinetic rotating headline phrases — Fills Code identity voice.
const ROTATE_PHRASES = [
  'BUILD. DESIGN. INNOVATE.',
  'WEB DEVELOPMENT',
  'AI INTEGRATION',
  'UI/UX DESIGN',
  'CODE BEYOND LIMITS.',
];

export const HeroSection: FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const pointerStageRef = useRef<HTMLDivElement>(null);
  const primaryBtnRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { locale, data } = usePortfolioStore();
  const isId = locale === 'id';

  const featuredThumbs = useMemo(() => {
    const projects = data?.projects ?? [];
    if (projects.length > 0) {
      return projects.slice(0, 3).map((p, idx) => ({
        slug: p.slug?.[locale] || p.slug?.en || p.id || FALLBACK_THUMBS[idx]?.slug || `project-${idx}`,
        title: p.title?.[locale] || p.title?.en || FALLBACK_THUMBS[idx]?.title || 'Project',
        cover: p.cover || FALLBACK_THUMBS[idx]?.cover || '/assets/porto/Thumbnail_03_DuitAI.jpg',
        category: p.category?.[locale] || p.category?.en || FALLBACK_THUMBS[idx]?.category || 'Web',
      }));
    }
    return FALLBACK_THUMBS;
  }, [data?.projects, locale]);

  const activeSocials = useMemo(() => {
    const list = data?.settings?.socials ?? [];
    return list.filter((s) => Boolean(s.href));
  }, [data?.settings?.socials]);

  useGSAP(
    () => {
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Reduced motion: keep everything at its natural, fully-visible state.
      if (prefersReducedMotion) {
        const rLines = heroRef.current
          ? gsap.utils.toArray<HTMLElement>('.hero-rotate-line', heroRef.current)
          : [];
        rLines.forEach((line, i) => gsap.set(line, { opacity: i === 0 ? 1 : 0, yPercent: 0 }));
        return;
      }

      const tl = gsap.timeline({
        defaults: {
          ease: motionTokens?.easeOut || 'power3.out',
          duration: motionTokens?.enter || 0.65,
        },
      });

      tl.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        stagger: motionTokens?.stagger || 0.07,
        clearProps: 'transform,opacity',
      })
        .from(
          '.hero-portrait-frame',
          {
            scale: 1.04,
            opacity: 0,
            duration: 0.8,
            clearProps: 'transform,opacity',
          },
          '-=0.45'
        )
        .from(
          '.hero-float-card',
          {
            y: 20,
            opacity: 0,
            stagger: 0.1,
            duration: 0.55,
            clearProps: 'transform,opacity',
          },
          '-=0.45'
        );

      // Continuous gentle float on the decorative cards (transform only).
      const floatCards = gsap.utils.toArray<HTMLElement>('.hero-float-card');
      if (floatCards.length > 0) {
        gsap.to(floatCards, {
          y: -6,
          duration: 2.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          stagger: 0.4,
          delay: 1.1,
        });
      }

      const mm = gsap.matchMedia();

      // Scroll parallax depth for the portrait stage + orbit ring.
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.to('.hero-portrait-frame', {
          y: -32,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
        gsap.to('.hero-orbit-ring', {
          y: -18,
          rotation: 16,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      // Lightweight pointer parallax on the hero visual stage (fine pointers only).
      mm.add(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const stage = pointerStageRef.current;
          if (!stage) return;
          const xTo = gsap.quickTo(stage, 'x', { duration: 0.6, ease: 'power3' });
          const yTo = gsap.quickTo(stage, 'y', { duration: 0.6, ease: 'power3' });
          const onMove = (e: PointerEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            xTo(nx * 20); // ±10px
            yTo(ny * 20);
          };
          window.addEventListener('pointermove', onMove, { passive: true });
          return () => {
            window.removeEventListener('pointermove', onMove);
            gsap.set(stage, { x: 0, y: 0 });
          };
        }
      );

      // Gentle magnetic pull on the primary hero CTA (±8px, expo.out return).
      mm.add(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const btn = primaryBtnRef.current;
          if (!btn) return;
          const bx = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3' });
          const by = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3' });
          const onMove = (e: PointerEvent) => {
            const rect = btn.getBoundingClientRect();
            const relX = e.clientX - (rect.left + rect.width / 2);
            const relY = e.clientY - (rect.top + rect.height / 2);
            bx(gsap.utils.clamp(-8, 8, relX * 0.28));
            by(gsap.utils.clamp(-8, 8, relY * 0.28));
          };
          const onLeave = () => {
            gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
          };
          btn.addEventListener('pointermove', onMove);
          btn.addEventListener('pointerleave', onLeave);
          return () => {
            btn.removeEventListener('pointermove', onMove);
            btn.removeEventListener('pointerleave', onLeave);
            gsap.set(btn, { x: 0, y: 0 });
          };
        }
      );

      // Kinetic rotating headline (Buzzworthy-style): per-character reveal with
      // identity phrases cycling every ~3.2s. transform/opacity only.
      const rotator = heroRef.current?.querySelector<HTMLElement>('.hero-rotator');
      const rotateLines = rotator
        ? gsap.utils.toArray<HTMLElement>('.hero-rotate-line', rotator)
        : [];
      const rotateSplits: SplitText[] = [];
      let rotateTl: gsap.core.Timeline | null = null;

      if (rotateLines.length > 0) {
        rotateLines.forEach((line) => {
          const split = new SplitText(line, { type: 'chars' });
          rotateSplits.push(split);
          gsap.set(split.chars, { yPercent: 100, opacity: 0 });
        });

        rotateTl = gsap.timeline({ repeat: -1 });
        rotateSplits.forEach((split) => {
          rotateTl!
            .to(split.chars, {
              yPercent: 0,
              opacity: 1,
              duration: 0.5,
              ease: 'power3.out',
              stagger: 0.03,
            })
            .to({}, { duration: 3.2 }) // hold the phrase before rotating out
            .to(split.chars, {
              yPercent: -100,
              opacity: 0,
              duration: 0.45,
              ease: 'power2.in',
              stagger: 0.02,
            });
        });

        // Pause rotation while the hero is scrolled out of the viewport.
        ScrollTrigger.create({
          trigger: heroRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            if (self.isActive) rotateTl?.play();
            else rotateTl?.pause();
          },
        });
      }

      return () => {
        rotateSplits.forEach((split) => split.revert());
        rotateTl?.kill();
        mm.revert();
      };
    },
    { scope: heroRef }
  );

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const popularProject = featuredThumbs[0];

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative z-10 min-h-[min(100svh,940px)] overflow-x-clip pt-28 pb-12 md:pt-36 md:pb-16 flex flex-col justify-between"
    >
      <div className="mx-auto w-[min(100%-32px,1320px)] flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* LEFT COLUMN (approx 48% -> 6 cols) */}
          <div className="lg:col-span-6 flex flex-col items-start">
            {/* Eyebrow pill + pulse waveform */}
            <div className="hero-stagger mb-5 inline-flex items-center gap-3 rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.72)] px-4 py-1.5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <span className="h-2 w-2 rounded-full bg-[#55D6A3] shadow-[0_0_10px_#55D6A3]" />
              <span className="text-xs font-medium tracking-[0.08em] uppercase text-[#F4F5FA]">
                {isId ? 'Freelance Web Developer' : 'Freelance Web Developer'}
              </span>
              {/* Pulse waveform */}
              <span
                aria-hidden="true"
                className="flex items-end gap-[2.5px] h-3.5 pl-1"
              >
                <span className="w-[2px] h-1.5 rounded-full bg-[#8975FF] animate-pulse" />
                <span className="w-[2px] h-3 rounded-full bg-[#668BFF] animate-pulse [animation-delay:150ms]" />
                <span className="w-[2px] h-2 rounded-full bg-[#8ACBFF] animate-pulse [animation-delay:300ms]" />
                <span className="w-[2px] h-3.5 rounded-full bg-[#8975FF] animate-pulse [animation-delay:450ms]" />
              </span>
            </div>

            {/* Display H1 */}
            <h1 className="text-[clamp(2.85rem,7.2vw,6.4rem)] font-bold leading-[0.98] sm:leading-[0.94] tracking-[-0.02em] sm:tracking-[-0.04em] text-[#F4F5FA]">
              fills code
            </h1>

            {/* Kinetic rotating headline — per-character phrases (decorative) */}
            <div
              aria-hidden="true"
              className="hero-stagger hero-rotator relative mt-2 h-[2.9rem] w-full overflow-hidden"
            >
              {ROTATE_PHRASES.map((phrase, idx) => (
                <span
                  key={phrase}
                  className="hero-rotate-line absolute inset-0 flex items-center whitespace-nowrap text-[clamp(1.35rem,3vw,2.3rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-[#A99BFF]"
                  style={{ opacity: idx === 0 ? 1 : 0, willChange: 'transform, opacity' }}
                >
                  {phrase}
                </span>
              ))}
            </div>

            {/* Tagline with Innovate in italic serif gradient */}
            <p className="hero-stagger mt-3 text-[clamp(1.65rem,3.1vw,2.65rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#F4F5FA]">
              Build. Design.{' '}
              <span
                className="italic font-normal bg-gradient-to-r from-[#8A75FF] via-[#668BFF] to-[#9BC8FF] bg-clip-text text-transparent pr-1.5"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                Innovate.
              </span>
            </p>

            {/* Supporting copy */}
            <p className="hero-stagger mt-5 max-w-lg text-base sm:text-[17px] leading-[1.65] text-[#A1A8B8]">
              {isId
                ? 'Merancang pengalaman web modern dengan kode yang bersih, desain yang matang, dan ide-ide kreatif.'
                : 'Crafting modern web experiences with clean code, thoughtful design, and creative ideas.'}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="hero-stagger mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                ref={primaryBtnRef}
                onClick={() => scrollToSection('work')}
                className="group inline-flex items-center gap-2 rounded-full bg-[#F4F5FA] px-6 py-3.5 text-sm font-semibold text-[#08090D] shadow-[0_0_30px_rgba(137,117,255,0.22)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-[0.98] touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
              >
                <span>{isId ? 'Lihat Karya' : 'View My Work'}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="inline-flex items-center gap-2 rounded-full border border-[rgba(235,239,255,0.18)] bg-[rgba(20,22,31,0.6)] px-6 py-3.5 text-sm font-semibold text-[#F4F5FA] backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 hover:border-[rgba(137,117,255,0.45)] hover:bg-[rgba(25,28,39,0.8)] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-[0.98] touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
              >
                <span>{isId ? 'Hubungi Saya' : 'Contact Me'}</span>
              </button>
            </div>

            {/* Wide Featured Work card with 3 angled project thumbnails */}
            <GlassPanel
              hoverable
              onClick={() => scrollToSection('work')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  scrollToSection('work');
                }
              }}
              aria-label={isId ? 'Lihat karya unggulan' : 'Explore featured work'}
              className="hero-stagger mt-9 w-full max-w-lg cursor-pointer px-5 py-4 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A99BFF]">
                  {isId ? 'Karya Pilihan' : 'Featured Work'}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#F4F5FA]">
                  {isId
                    ? 'Jelajahi proyek web & produk pilihan'
                    : 'Explore selected web & product builds'}
                </p>
              </div>

              <div className="flex items-center -space-x-3 pr-1 shrink-0">
                {featuredThumbs.map((thumb, idx) => {
                  const rotations = ['-rotate-6', 'rotate-0 z-10', 'rotate-6'];
                  return (
                    <div
                      key={thumb.slug}
                      className={`h-12 w-16 overflow-hidden rounded-lg border border-[rgba(235,239,255,0.22)] bg-[#12141C] shadow-lg transition-transform duration-300 group-hover:scale-105 ${rotations[idx]}`}
                    >
                      <img
                        src={thumb.cover}
                        alt={thumb.title}
                        className="h-full w-full object-cover"
                        loading="eager"
                      />
                    </div>
                  );
                })}
              </div>
            </GlassPanel>
          </div>

          {/* RIGHT COLUMN (approx 52% -> 6 cols) */}
          <div
            ref={pointerStageRef}
            className="lg:col-span-6 relative flex flex-col items-center justify-center"
          >
            <div className="hero-portrait-frame relative w-full max-w-[490px] aspect-[4/4.3] flex items-center justify-center">
              {/* Ambient violet-blue sphere behind portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full opacity-60 blur-[64px]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(137, 117, 255, 0.42), rgba(102, 139, 255, 0.2) 48%, transparent 74%)',
                }}
              />

              {/* Orbital ring behind portrait */}
              <svg
                aria-hidden="true"
                viewBox="0 0 500 500"
                className="hero-orbit-ring pointer-events-none absolute inset-0 h-full w-full max-w-full opacity-75"
                fill="none"
              >
                <circle
                  cx="250"
                  cy="250"
                  r="205"
                  stroke="url(#heroOrbitGrad)"
                  strokeWidth="1"
                  strokeDasharray="5 7"
                />
                <circle
                  cx="250"
                  cy="250"
                  r="238"
                  stroke="rgba(235, 239, 255, 0.12)"
                  strokeWidth="0.8"
                />
                <ellipse
                  cx="250"
                  cy="255"
                  rx="232"
                  ry="92"
                  transform="rotate(-18 250 255)"
                  stroke="rgba(138, 203, 255, 0.22)"
                  strokeWidth="1"
                />
                <defs>
                  <linearGradient
                    id="heroOrbitGrad"
                    x1="45"
                    y1="45"
                    x2="455"
                    y2="455"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#8975FF" stopOpacity="0.65" />
                    <stop offset="0.5" stopColor="#668BFF" stopOpacity="0.25" />
                    <stop offset="1" stopColor="#8ACBFF" stopOpacity="0.55" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Portrait image container */}
              <div className="relative z-10 h-[86%] w-[82%] overflow-hidden rounded-[28px] border border-[rgba(235,239,255,0.16)] bg-gradient-to-b from-[rgba(25,28,39,0.5)] to-[rgba(8,9,13,0.85)] shadow-[0_28px_80px_rgba(0,0,0,0.6)]">
                <img
                  src="/assets/image/hero.webp"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallback) {
                      img.dataset.fallback = '1';
                      img.src = '/assets/image/hero.png';
                    }
                  }}
                  alt="Fills Code mascot portrait"
                  className="h-full w-full object-cover object-top"
                  loading="eager"
                />
                {/* Bottom subtle fade for legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#08090D]/80 via-[#08090D]/25 to-transparent"
                />
              </div>

              {/* Floating Card 1: Skills with 3-bar ascending meter (top-left on md+) */}
              <GlassPanel
                variant="strong"
                className="hero-float-card hidden md:flex flex-col gap-2.5 px-4 py-3.5 w-[184px] md:absolute md:top-10 md:-left-4 lg:-left-8 z-30 shadow-[0_18px_45px_rgba(0,0,0,0.65)]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F5FA]">
                    <Code2 className="h-3.5 w-3.5 text-[#A99BFF]" />
                    <span>{isId ? 'Keahlian' : 'Skills'}</span>
                  </span>
                  <div
                    aria-hidden="true"
                    className="flex items-end gap-1 h-3.5"
                  >
                    <span className="w-1 h-1.5 rounded-sm bg-[#8975FF]/60" />
                    <span className="w-1 h-2.5 rounded-sm bg-[#668BFF]/80" />
                    <span className="w-1 h-3.5 rounded-sm bg-[#8ACBFF]" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {['React', 'TS', 'Motion'].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[rgba(235,239,255,0.07)] px-1.5 py-0.5 text-[10px] font-medium text-[#A5A9B7]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </GlassPanel>

              {/* Floating Card 2: Innovative Solutions (top-right on md+) */}
              <GlassPanel
                variant="strong"
                className="hero-float-card hidden md:flex items-center gap-3 px-4 py-3 max-w-[225px] md:absolute md:top-24 md:-right-2 lg:-right-6 z-30 shadow-[0_18px_45px_rgba(0,0,0,0.65)]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8975FF]/30 to-[#668BFF]/20 border border-[rgba(235,239,255,0.15)] text-[#A99BFF]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#F4F5FA] leading-tight">
                    {isId ? 'Solusi Inovatif' : 'Innovative Solutions'}
                  </p>
                  <p className="text-[11px] text-[#A5A9B7] mt-0.5">
                    {isId ? 'Cepat & terukur' : 'Modern & scalable'}
                  </p>
                </div>
              </GlassPanel>

              {/* Floating Card 3: Popular Projects mini-card (bottom-right on md+) */}
              {popularProject && (
                <GlassPanel
                  variant="strong"
                  hoverable
                  onClick={() => navigate(`/projects/${popularProject.slug}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/projects/${popularProject.slug}`);
                    }
                  }}
                  className="hero-float-card hidden md:flex items-center gap-3 p-2.5 pr-4 w-auto min-w-[252px] max-w-[300px] cursor-pointer md:absolute md:bottom-8 md:-right-3 lg:-right-6 z-20"
                >
                  <img
                    src={popularProject.cover}
                    alt={popularProject.title}
                    className="h-11 w-14 rounded-lg object-cover border border-[rgba(235,239,255,0.14)] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-[#A99BFF] whitespace-nowrap">
                      {isId ? 'Proyek Populer' : 'Popular Projects'}
                    </p>
                    <p className="text-xs font-semibold text-[#F4F5FA] leading-snug">
                      {popularProject.title}
                    </p>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A8B8] shrink-0" />
                </GlassPanel>
              )}
            </div>

            {/* Mobile static cards row (below portrait on < md) */}
            <div className="mt-5 grid w-full max-w-[490px] grid-cols-1 gap-3 sm:grid-cols-2 md:hidden">
              <GlassPanel className="hero-float-card flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Code2 className="h-4 w-4 text-[#A99BFF]" />
                  <div>
                    <p className="text-xs font-semibold text-[#F4F5FA]">
                      {isId ? 'Keahlian' : 'Skills'}
                    </p>
                    <p className="text-[11px] text-[#A5A9B7]">
                      React · TS · GSAP
                    </p>
                  </div>
                </div>
                <div aria-hidden="true" className="flex items-end gap-1 h-4">
                  <span className="w-1 h-1.5 rounded-sm bg-[#8975FF]/60" />
                  <span className="w-1 h-2.5 rounded-sm bg-[#668BFF]/80" />
                  <span className="w-1 h-3.5 rounded-sm bg-[#8ACBFF]" />
                </div>
              </GlassPanel>

              <GlassPanel className="hero-float-card flex items-center gap-2.5 px-4 py-3">
                <Layers className="h-4 w-4 text-[#8ACBFF] shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#F4F5FA]">
                    {isId ? 'Solusi Inovatif' : 'Innovative Solutions'}
                  </p>
                  <p className="text-[11px] text-[#A5A9B7]">
                    {isId ? 'Desain & performa' : 'Design & performance'}
                  </p>
                </div>
              </GlassPanel>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="hero-stagger mx-auto mt-12 w-[min(100%-32px,1320px)] pt-6 border-t border-[rgba(235,239,255,0.08)] flex flex-wrap items-center justify-between gap-4 text-xs text-[#9CA3AF]">
        {/* Follow Me socials */}
        <div className="flex items-center gap-3">
          <span className="uppercase tracking-[0.14em] text-[11px] text-[#9CA3AF]">
            {isId ? 'Ikuti Saya' : 'Follow Me'}
          </span>
          <span className="h-px w-6 bg-[rgba(235,239,255,0.16)]" />
          {activeSocials.length > 0 ? (
            <div className="flex items-center gap-2.5">
              {activeSocials.slice(0, 4).map((social: any, idx: number) => {
                const url = social.href || social.url;
                const label = social.label || social.name || 'Social';
                return (
                  <a
                    key={`${label}-${idx}`}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[rgba(235,239,255,0.12)] bg-[rgba(20,22,31,0.5)] px-3 py-1 text-[11px] font-medium text-[#A5A9B7] transition-colors hover:border-[rgba(137,117,255,0.4)] hover:text-[#F4F5FA]"
                  >
                    {label}
                  </a>
                );
              })}
            </div>
          ) : (
            <span className="text-[#A5A9B7]">@fillscode</span>
          )}
        </div>

        {/* Scroll Down */}
        <button
          type="button"
          onClick={() => scrollToSection('about')}
          className="group inline-flex items-center gap-2 text-xs font-medium text-[#A5A9B7] transition-colors hover:text-[#F4F5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
        >
          <span>{isId ? 'Gulir ke Bawah' : 'Scroll Down'}</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.6)] transition-transform duration-200 group-hover:translate-y-0.5">
            <ArrowDown className="h-3.5 w-3.5" />
          </span>
        </button>

        {/* Section marker */}
        <div className="font-mono text-xs tracking-widest text-[#A5A9B7]">
          <span className="text-[#F4F5FA] font-semibold">01</span>
          <span className="mx-1 text-[#737989]">/</span>
          <span>04</span>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
