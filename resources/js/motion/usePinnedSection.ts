import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface UsePinnedSectionOptions {
    /** Extra scroll distance while pinned on desktop (>=1024px). Default '+=55%' */
    end?: string;
    /** Optional dependency key (e.g. item count) so ScrollTrigger refreshes cleanly */
    deps?: unknown[];
}

export function usePinnedSection(
    sectionRef: RefObject<HTMLElement | null>,
    options: UsePinnedSectionOptions = {},
): void {
    const { end = '+=55%', deps = [] } = options;

    useGSAP(
        () => {
            const section = sectionRef.current;
            if (!section) return;

            const mm = gsap.matchMedia();

            const buildPinnedTimeline = (cfg: { pinEnd: string; scrub: number }) => {
                const headers = section.querySelectorAll<HTMLElement>('.pin-header');
                const cards = section.querySelectorAll<HTMLElement>('.pin-card');
                const accents = section.querySelectorAll<HTMLElement>('.pin-accent');

                const tl = gsap.timeline({
                    scrollTrigger: {
                        trigger: section,
                        start: 'top top',
                        end: cfg.pinEnd,
                        pin: true,
                        pinSpacing: true,
                        scrub: cfg.scrub,
                        anticipatePin: 1,
                        invalidateOnRefresh: true,
                    },
                });

                // Motion In
                if (headers.length > 0) {
                    tl.fromTo(
                        headers,
                        { opacity: 0.15, y: 28, scale: 0.96 },
                        {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            stagger: 0.06,
                            duration: 0.35,
                            ease: 'power2.out',
                        },
                        0,
                    );
                }

                if (cards.length > 0) {
                    tl.fromTo(
                        cards,
                        { opacity: 0.15, y: 28, scale: 0.96 },
                        {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            stagger: 0.08,
                            duration: 0.45,
                            ease: 'power2.out',
                        },
                        0.08,
                    );
                }

                if (accents.length > 0) {
                    tl.fromTo(accents, { scale: 0.96 }, { scale: 1.02, duration: 0.8, ease: 'none' }, 0);
                }

                // Motion Out (halus di akhir timeline scrub)
                const outTargets = [...Array.from(headers), ...Array.from(cards)];
                if (outTargets.length > 0) {
                    tl.to(
                        outTargets,
                        {
                            y: -12,
                            opacity: 0.85,
                            duration: 0.25,
                            ease: 'power1.in',
                        },
                        0.78,
                    );
                }
            };

            mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
                buildPinnedTimeline({ pinEnd: end, scrub: 0.65 });
            });

            mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
                buildPinnedTimeline({ pinEnd: '+=35%', scrub: 0.5 });
            });

            mm.add('(prefers-reduced-motion: reduce)', () => {
                const targets = section.querySelectorAll<HTMLElement>('.pin-header, .pin-card');
                if (targets.length > 0) {
                    gsap.set(targets, { opacity: 1, y: 0, scale: 1 });
                }
            });

            return () => mm.revert();
        },
        { scope: sectionRef, dependencies: deps },
    );
}
