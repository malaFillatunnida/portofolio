import { useCallback, useMemo, useRef, useState } from 'react';
import type { FC, FocusEvent } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { usePortfolioStore } from '../../data/store';
import { useMotionMode } from '../../motion/motionMode';
import { scrollToTarget } from '../../motion/SmoothScroll';
import { pickLocale } from '../../lib/localize';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const PortfolioSection: FC = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const horizontalTriggerRef = useRef<ScrollTrigger | null>(null);
    const panelRefs = useRef<(HTMLElement | null)[]>([]);

    const { locale, data } = usePortfolioStore();
    const { mode } = useMotionMode();
    const isId = locale === 'id';

    const [activeIndex, setActiveIndex] = useState(0);

    const projects = useMemo(() => {
        const raw = data?.projects ?? [];
        return [...raw]
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((p, idx) => ({
                id: p.id,
                slug: pickLocale(p.slug, locale) || p.id || `project-${idx + 1}`,
                title: pickLocale(p.title, locale) || 'Project',
                category: pickLocale(p.category, locale),
                summary: pickLocale(p.summary, locale) || pickLocale(p.description, locale),
                cover: p.cover || '/assets/porto/Thumbnail_03_DuitAI.jpg',
                tags: Array.isArray(p.tags) ? p.tags : [],
                year: p.year || '',
                href: p.href,
                repoHref: p.repoHref,
            }));
    }, [data?.projects, locale]);

    const total = projects.length;

    useGSAP(
        () => {
            const sectionEl = sectionRef.current;
            const trackEl = trackRef.current;
            if (!sectionEl || total === 0) return;

            if (mode === 'full' && trackEl) {
                const getScrollDistance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth);
                const splits: SplitText[] = [];

                const scrollTween = gsap.to(trackEl, {
                    x: () => -getScrollDistance(),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: sectionEl,
                        start: 'top top',
                        end: () => `+=${getScrollDistance()}`,
                        pin: true,
                        scrub: 1,
                        anticipatePin: 1,
                        invalidateOnRefresh: true,
                        onUpdate: (self) => {
                            if (total <= 1) return;
                            const nextIdx = Math.min(total - 1, Math.max(0, Math.round(self.progress * (total - 1))));
                            setActiveIndex(nextIdx);
                        },
                    },
                });

                horizontalTriggerRef.current = scrollTween.scrollTrigger ?? null;

                panelRefs.current.forEach((panel) => {
                    if (!panel) return;
                    const img = panel.querySelector('.karya-media-img');
                    const titleEl = panel.querySelector('.karya-panel-title');

                    if (img) {
                        gsap.fromTo(
                            img,
                            { xPercent: -12 },
                            {
                                xPercent: 12,
                                ease: 'none',
                                scrollTrigger: {
                                    trigger: panel,
                                    containerAnimation: scrollTween,
                                    start: 'left right',
                                    end: 'right left',
                                    scrub: true,
                                },
                            },
                        );
                    }

                    if (titleEl) {
                        const split = new SplitText(titleEl, { type: 'lines' });
                        splits.push(split);
                        gsap.fromTo(
                            split.lines,
                            { yPercent: 100, autoAlpha: 0 },
                            {
                                yPercent: 0,
                                autoAlpha: 1,
                                duration: 0.7,
                                stagger: 0.06,
                                ease: 'expo.out',
                                scrollTrigger: {
                                    trigger: panel,
                                    containerAnimation: scrollTween,
                                    start: 'left 75%',
                                    toggleActions: 'play none none reverse',
                                },
                            },
                        );
                    }
                });

                return () => {
                    horizontalTriggerRef.current = null;
                    splits.forEach((s) => s.revert());
                };
            }

            // Vertical list for lite / mobile (or still without animation)
            const mediaWraps = sectionEl.querySelectorAll('.karya-vertical-media');
            if (mode === 'still') {
                gsap.set(mediaWraps, { clipPath: 'inset(0 0 0% 0)' });
                return;
            }

            mediaWraps.forEach((wrap) => {
                gsap.fromTo(
                    wrap,
                    { clipPath: 'inset(0 0 100% 0)' },
                    {
                        clipPath: 'inset(0 0 0% 0)',
                        duration: 0.9,
                        ease: 'expo.out',
                        scrollTrigger: {
                            trigger: wrap,
                            start: 'top 82%',
                            once: true,
                        },
                    },
                );
            });
        },
        { scope: sectionRef, dependencies: [mode, total, locale] },
    );

    const scrollToPanel = useCallback(
        (index: number) => {
            const st = horizontalTriggerRef.current;
            if (!st || total <= 1) return;
            const ratio = index / (total - 1);
            const targetY = st.start + (st.end - st.start) * ratio;
            scrollToTarget(targetY);
        },
        [total],
    );

    const handlePanelFocus = useCallback(
        (index: number, _e: FocusEvent<HTMLElement>) => {
            if (mode !== 'full') return;
            scrollToPanel(index);
        },
        [mode, scrollToPanel],
    );

    if (total === 0) {
        return null;
    }

    return (
        <section
            id="karya"
            ref={sectionRef}
            aria-labelledby="karya-heading"
            className="relative z-20 bg-[#121A4F] py-[var(--section-py)] scroll-mt-24 overflow-x-clip"
        >
            <div className="weave-grid mb-12">
                <div className="col-start-2 lg:col-start-2 lg:col-span-11 flex flex-wrap items-end justify-between gap-6">
                    <h2 id="karya-heading" className="scene-title text-[#F1ECDD]">
                        {isId ? 'Karya Pilihan' : 'Selected Work'}
                    </h2>
                    <Link to="/projects" className="thread-link text-[#F1ECDD] font-semibold">
                        {isId ? 'Semua proyek' : 'All projects'}
                    </Link>
                </div>
            </div>

            {mode === 'full' ? (
                <div className="relative">
                    <div
                        ref={trackRef}
                        className="flex items-start gap-[6vw] pl-[calc(var(--page-margin)+56px+24px)] pr-[12vw]"
                    >
                        {projects.map((project, idx) => (
                            <article
                                key={project.id}
                                ref={(el) => {
                                    panelRefs.current[idx] = el;
                                }}
                                onFocus={(e) => handlePanelFocus(idx, e)}
                                className="w-[78vw] shrink-0 grid grid-cols-12 gap-8 items-start"
                            >
                                <div className="col-span-5 flex flex-col items-start text-left">
                                    {(project.category || project.year) && (
                                        <p className="text-sm text-[#C9C3B0] mb-3">
                                            {[project.category, project.year].filter(Boolean).join(', ')}
                                        </p>
                                    )}

                                    <h3 className="karya-panel-title font-display text-[clamp(1.75rem,3vw,3rem)] font-bold leading-[1.02] text-[#F1ECDD]">
                                        {project.title}
                                    </h3>

                                    {project.summary && (
                                        <p className="mt-4 max-w-[48ch] text-[var(--text-base)] text-[#C9C3B0]">
                                            {project.summary}
                                        </p>
                                    )}

                                    {project.tags.length > 0 && (
                                        <ul className="mt-6 flex flex-wrap gap-2">
                                            {project.tags.slice(0, 5).map((tag) => (
                                                <li key={tag} className="weave-chip">
                                                    {tag}
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    <div className="mt-8 flex flex-wrap items-center gap-6">
                                        <Link
                                            to={`/projects/${project.slug}`}
                                            className="thread-link text-[#F1ECDD] font-semibold"
                                        >
                                            {isId ? 'Lihat proyek' : 'View project'}
                                        </Link>
                                        {project.repoHref && (
                                            <a
                                                href={project.repoHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="thread-link text-[#C9C3B0]"
                                            >
                                                {isId ? 'Kode sumber' : 'Source code'}
                                            </a>
                                        )}
                                    </div>
                                </div>

                                <div className="col-span-7 overflow-hidden bg-[#1F2E8C] aspect-[3/2] rounded-none">
                                    <Link to={`/projects/${project.slug}`} className="block h-full w-full">
                                        <img
                                            src={project.cover}
                                            alt={project.title}
                                            width={1200}
                                            height={800}
                                            loading={idx === 0 ? 'eager' : 'lazy'}
                                            className="karya-media-img h-full w-full object-cover rounded-none scale-110"
                                        />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>

                    {/* Simpul navigation rail */}
                    <div className="weave-grid mt-12">
                        <div className="col-start-2 lg:col-start-2 lg:col-span-11 stitch-divider pt-6">
                            <div className="relative flex items-center gap-6">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#E0405F]/35"
                                />
                                {projects.map((project, idx) => {
                                    const isActive = idx === activeIndex;
                                    return (
                                        <button
                                            key={project.id}
                                            type="button"
                                            onClick={() => scrollToPanel(idx)}
                                            aria-label={`${isId ? 'Gulir ke' : 'Scroll to'} ${project.title}`}
                                            aria-current={isActive ? 'step' : undefined}
                                            className="relative z-10 flex h-11 w-11 items-center justify-center cursor-pointer"
                                        >
                                            <span
                                                className={`block h-2.5 w-2.5 rounded-full border-2 border-[#E0405F] transition-colors duration-200 ${
                                                    isActive ? 'bg-[#E0405F]' : 'bg-[#121A4F]'
                                                }`}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="weave-grid">
                    <ul className="col-start-2 lg:col-start-2 lg:col-span-11">
                        {projects.map((project, idx) => (
                            <li key={project.id} className="stitch-divider py-10">
                                <article className="grid grid-cols-1 lg:grid-cols-11 gap-8 items-start">
                                    <div className="lg:col-span-6 overflow-hidden bg-[#1F2E8C] aspect-[3/2] rounded-none karya-vertical-media">
                                        <Link to={`/projects/${project.slug}`} className="block h-full w-full">
                                            <img
                                                src={project.cover}
                                                alt={project.title}
                                                width={1200}
                                                height={800}
                                                loading={idx === 0 ? 'eager' : 'lazy'}
                                                className="h-full w-full object-cover rounded-none"
                                            />
                                        </Link>
                                    </div>

                                    <div className="lg:col-span-5 flex flex-col items-start text-left">
                                        {(project.category || project.year) && (
                                            <p className="text-sm text-[#C9C3B0] mb-2">
                                                {[project.category, project.year].filter(Boolean).join(', ')}
                                            </p>
                                        )}

                                        <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-[#F1ECDD]">
                                            {project.title}
                                        </h3>

                                        {project.summary && (
                                            <p className="mt-3 max-w-[52ch] text-[var(--text-base)] text-[#C9C3B0]">
                                                {project.summary}
                                            </p>
                                        )}

                                        {project.tags.length > 0 && (
                                            <ul className="mt-5 flex flex-wrap gap-2">
                                                {project.tags.slice(0, 5).map((tag) => (
                                                    <li key={tag} className="weave-chip">
                                                        {tag}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}

                                        <div className="mt-6 flex flex-wrap items-center gap-6">
                                            <Link
                                                to={`/projects/${project.slug}`}
                                                className="thread-link text-[#F1ECDD] font-semibold"
                                            >
                                                {isId ? 'Lihat proyek' : 'View project'}
                                            </Link>
                                            {project.repoHref && (
                                                <a
                                                    href={project.repoHref}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="thread-link text-[#C9C3B0]"
                                                >
                                                    {isId ? 'Kode sumber' : 'Source code'}
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
};

export default PortfolioSection;
