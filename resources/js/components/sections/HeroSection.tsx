import { useMemo, useRef, useState } from 'react';
import type { FC } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { useGSAP } from '@gsap/react';
import { usePortfolioStore } from '../../data/store';
import { useMotionMode } from '../../motion/motionMode';
import { scrollToTarget } from '../../motion/SmoothScroll';
import { pickLocale } from '../../lib/localize';
import { WeaveField } from '../ui/WeaveField';

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, MorphSVGPlugin);

const CURVED_THREAD_PATH = 'M 148 164 C 110 250, 36 320, 28 480 C 24 590, 28 720, 28 920';
const STRAIGHT_THREAD_PATH = 'M 28 0 C 28 240, 28 480, 28 680 C 28 780, 28 850, 28 920';

export const HeroSection: FC = () => {
    const heroRef = useRef<HTMLElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const subtitleRef = useRef<HTMLDivElement>(null);
    const threadPathRef = useRef<SVGPathElement>(null);

    const { locale, data } = usePortfolioStore();
    const { mode } = useMotionMode();
    const isId = locale === 'id';

    const [weaveProgress, setWeaveProgress] = useState(0);

    const resolvedEmail = useMemo(() => {
        const email = data?.settings?.email;
        if (!email || email === 'hello@fillscode.dev' || email === 'hello@fillscode.tech') {
            return 'admin@fillscode.tech';
        }
        return email;
    }, [data?.settings?.email]);

    const titleLines = useMemo(() => {
        const brand = data?.settings?.heroTitle || 'Fills Code';
        const tagline = pickLocale(data?.settings?.tagline, locale) || 'Build. Design. Innovate.';
        return [brand, tagline];
    }, [data?.settings?.heroTitle, data?.settings?.tagline, locale]);

    const subtitleText = useMemo(() => {
        const raw = pickLocale(data?.settings?.heroSubtitle, locale);
        if (raw) return raw;
        return isId
            ? 'Merancang produk web yang cepat, rapi, dan mudah dipakai.'
            : 'Crafting web products that feel fast, clear, and human.';
    }, [data?.settings?.heroSubtitle, isId, locale]);

    useGSAP(
        () => {
            const heroEl = heroRef.current;
            const titleEl = titleRef.current;
            const subEl = subtitleRef.current;
            const pathEl = threadPathRef.current;
            if (!heroEl || !titleEl || !subEl || !pathEl) return;

            const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
            const initialWdth = isMobile ? 100 : 130;

            const lineInners = titleEl.querySelectorAll<HTMLElement>('.hero-line-inner');
            const revealEls: HTMLElement[] = [...Array.from(lineInners), subEl];

            // Fail-open handoff: once GSAP owns the reveal, drop the CSS
            // failsafe so scroll choreography (subtitle fade-out) keeps control.
            const markRevealed = () => {
                revealEls.forEach((el) => el.classList.add('reveal-done'));
            };

            // Fail-open backstop: no matter what happens to GSAP/rAF/timers
            // scheduling, force the Hero visible within ~1.6s of mount.
            let failsafeId = 0;
            const armFailsafe = () => {
                failsafeId = window.setTimeout(() => {
                    // Keep autoAlpha (inline visibility:visible) — clearing it would
                    // hand control back to `.js [data-reveal]{visibility:hidden}` and
                    // re-hide the hero permanently once `.reveal-done` drops the
                    // CSS failsafe animation.
                    gsap.set(revealEls, { autoAlpha: 1, y: 0 });
                    markRevealed();
                }, 1550);
            };

            if (mode === 'still') {
                gsap.set(heroEl, { '--wdth': initialWdth });
                gsap.set(lineInners, { yPercent: 0, autoAlpha: 1 });
                gsap.set(subEl, { autoAlpha: 1 });
                gsap.set(pathEl, { drawSVG: '100%', attr: { d: STRAIGHT_THREAD_PATH } });
                markRevealed();
                setWeaveProgress(0);
                return;
            }

            armFailsafe();
            gsap.set(heroEl, { '--wdth': initialWdth });

            // Muat sequence (<= 1.6s total)
            const loadTl = gsap.timeline({ onComplete: markRevealed });

            loadTl
                .fromTo(
                    lineInners,
                    { y: 32, autoAlpha: 0 },
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.85,
                        stagger: 0.08,
                        ease: 'expo.out',
                        clearProps: 'transform',
                    },
                    0,
                )
                .fromTo(
                    pathEl,
                    { drawSVG: '0%' },
                    {
                        drawSVG: '100%',
                        duration: 1.2,
                        ease: 'power2.inOut',
                    },
                    0.5,
                )
                .fromTo(
                    subEl,
                    { autoAlpha: 0 },
                    {
                        autoAlpha: 1,
                        duration: 0.4,
                        ease: 'expo.out',
                    },
                    1.1,
                );

            // Scroll choreography
            const pinEnd = mode === 'full' ? '+=150%' : '+=80%';
            const scrollTl = gsap.timeline({
                scrollTrigger: {
                    trigger: heroEl,
                    start: 'top top',
                    end: pinEnd,
                    pin: true,
                    pinSpacing: false,
                    scrub: 0.8,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => {
                        setWeaveProgress(Number((self.progress * 0.35).toFixed(3)));
                    },
                },
            });

            scrollTl
                .to(
                    heroEl,
                    {
                        '--wdth': 78,
                        ease: 'none',
                        duration: 1,
                    },
                    0,
                )
                .to(
                    titleEl,
                    {
                        scale: 0.8,
                        transformOrigin: 'left top',
                        ease: 'none',
                        duration: 1,
                    },
                    0,
                )
                .to(
                    subEl,
                    {
                        autoAlpha: 0,
                        ease: 'none',
                        duration: 0.4,
                    },
                    0,
                )
                .to(
                    pathEl,
                    {
                        morphSVG: STRAIGHT_THREAD_PATH,
                        ease: 'none',
                        duration: 1,
                    },
                    0,
                );

            return () => {
                window.clearTimeout(failsafeId);
            };
        },
        { scope: heroRef, dependencies: [mode, locale] },
    );

    return (
        <section
            id="home"
            ref={heroRef}
            className="relative z-10 min-h-[100svh] bg-[#121A4F] overflow-x-clip flex items-center pt-28 pb-16"
        >
            <WeaveField weaveProgress={weaveProgress} />

            {/* Curved thread SVG in column 1 */}
            <svg
                aria-hidden="true"
                viewBox="0 0 220 900"
                preserveAspectRatio="none"
                className="pointer-events-none absolute left-[var(--page-margin)] top-0 h-full w-[72px] md:w-[140px] z-10 overflow-visible"
            >
                <path
                    ref={threadPathRef}
                    d={CURVED_THREAD_PATH}
                    fill="none"
                    stroke="var(--thread)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />
            </svg>

            <div className="weave-grid relative z-20">
                <div className="col-start-2 lg:col-start-2 lg:col-span-11 flex flex-col items-start text-left">
                    <h1
                        ref={titleRef}
                        className="hero-title text-[#F1ECDD] text-[clamp(2.75rem,7.2vw,6.25rem)] leading-[1.04] max-w-full"
                    >
                        {titleLines.map((line, idx) => (
                            <span key={idx} className="block">
                                <span className="hero-line-inner block" data-reveal>
                                    {line}
                                </span>
                            </span>
                        ))}
                    </h1>

                    <div ref={subtitleRef} className="mt-8 flex flex-col items-start gap-6" data-reveal>
                        <p className="max-w-[58ch] text-[var(--text-base)] leading-[1.65] text-[#C9C3B0]">
                            {subtitleText}
                        </p>

                        <div className="flex flex-wrap items-center gap-6">
                            <button type="button" onClick={() => scrollToTarget('#karya')} className="btn-kunyit">
                                {isId ? 'Lihat karya' : 'View work'}
                            </button>

                            <a href={`mailto:${resolvedEmail}`} className="thread-link text-[#F1ECDD] font-semibold">
                                {isId ? 'Kirim email' : 'Send email'}
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
