import { useMemo, useRef } from 'react';
import type { FC } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { usePortfolioStore } from '../../data/store';
import { useMotionMode } from '../../motion/motionMode';
import { pickLocale } from '../../lib/localize';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const AboutSection: FC = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const bioRef = useRef<HTMLParagraphElement>(null);
    const factsRef = useRef<HTMLUListElement>(null);
    const nodeRef = useRef<HTMLSpanElement>(null);

    const { locale, data } = usePortfolioStore();
    const { mode } = useMotionMode();
    const isId = locale === 'id';

    const heading = useMemo(() => {
        return (
            pickLocale(data?.settings?.aboutTitle, locale) ||
            (isId ? 'Mengubah ide menjadi pengalaman digital.' : 'Turning ideas into digital experiences.')
        );
    }, [data?.settings?.aboutTitle, isId, locale]);

    const bioText = useMemo(() => {
        return (
            pickLocale(data?.settings?.aboutBio, locale) ||
            (isId
                ? 'Fills Code adalah studio pengembangan kreatif beranggotakan dua orang yang berbasis di Semarang.'
                : 'Fills Code is a two-person creative development studio based in Semarang.')
        );
    }, [data?.settings?.aboutBio, isId, locale]);

    const wordCount = useMemo(() => {
        return bioText.trim().split(/\s+/).filter(Boolean).length;
    }, [bioText]);

    const realFacts = useMemo(() => {
        const facts: { label: string; value: string }[] = [];
        const projectCount = data?.projects?.length ?? 0;
        const teamMembers = data?.team ?? [];

        if (projectCount > 0) {
            facts.push({
                label: isId ? 'Karya terpublikasi' : 'Published works',
                value: String(projectCount),
            });
        }

        if (teamMembers.length > 0) {
            facts.push({
                label: isId ? 'Tim inti' : 'Core builders',
                value: teamMembers.map((m) => m.name).join(' & '),
            });
        }

        const location = pickLocale(data?.settings?.location, locale);
        if (location) {
            facts.push({
                label: isId ? 'Basis' : 'Based in',
                value: location,
            });
        }

        return facts.slice(0, 3);
    }, [data?.projects?.length, data?.team, data?.settings?.location, isId, locale]);

    useGSAP(
        () => {
            const sectionEl = sectionRef.current;
            const bioEl = bioRef.current;
            const factsEl = factsRef.current;
            const nodeEl = nodeRef.current;
            if (!sectionEl || !bioEl) return;

            const factItems = factsEl ? factsEl.querySelectorAll('.about-fact') : [];

            if (mode === 'still') {
                if (nodeEl) gsap.set(nodeEl, { scale: 1 });
                gsap.set(bioEl, { opacity: 1 });
                if (factItems.length > 0) gsap.set(factItems, { autoAlpha: 1 });
                return;
            }

            const split = new SplitText(bioEl, { type: 'words' });
            gsap.set(split.words, { opacity: 0.18 });
            if (factItems.length > 0) gsap.set(factItems, { autoAlpha: 0 });
            if (nodeEl) gsap.set(nodeEl, { scale: 0 });

            const shouldPin = mode === 'full' && wordCount >= 60;

            if (shouldPin) {
                const tl = gsap.timeline({
                    scrollTrigger: {
                        trigger: sectionEl,
                        start: 'top top',
                        end: '+=220%',
                        pin: true,
                        scrub: 0.8,
                        anticipatePin: 1,
                        invalidateOnRefresh: true,
                    },
                });

                if (nodeEl) {
                    tl.to(nodeEl, { scale: 1, duration: 0.12, ease: 'back.out(2)' }, 0);
                }

                tl.to(
                    split.words,
                    {
                        opacity: 1,
                        stagger: 0.7 / Math.max(1, split.words.length),
                        duration: 0.25,
                        ease: 'none',
                    },
                    0,
                );

                if (factItems.length > 0) {
                    tl.to(
                        factItems,
                        {
                            autoAlpha: 1,
                            stagger: 0.08,
                            duration: 0.15,
                            ease: 'expo.out',
                        },
                        0.7,
                    );
                }
            } else {
                if (nodeEl) {
                    gsap.to(nodeEl, {
                        scale: 1,
                        duration: 0.5,
                        ease: 'back.out(2)',
                        scrollTrigger: {
                            trigger: sectionEl,
                            start: 'top 75%',
                            toggleActions: 'play none none reverse',
                        },
                    });
                }

                gsap.to(split.words, {
                    opacity: 1,
                    stagger: 0.04,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: bioEl,
                        start: 'top 80%',
                        end: 'bottom 40%',
                        scrub: 0.8,
                        invalidateOnRefresh: true,
                    },
                });

                if (factItems.length > 0) {
                    gsap.to(factItems, {
                        autoAlpha: 1,
                        stagger: 0.12,
                        duration: 0.4,
                        ease: 'expo.out',
                        scrollTrigger: {
                            trigger: factsEl,
                            start: 'top 80%',
                            toggleActions: 'play none none reverse',
                        },
                    });
                }
            }

            return () => {
                split.revert();
            };
        },
        { scope: sectionRef, dependencies: [mode, locale, wordCount] },
    );

    return (
        <section
            id="tentang"
            ref={sectionRef}
            aria-labelledby="tentang-heading"
            className="relative z-20 bg-[#121A4F] py-[var(--section-py)] scroll-mt-24"
        >
            <div className="weave-grid">
                <div className="col-start-1 flex justify-center pt-3" aria-hidden="true">
                    <span
                        ref={nodeRef}
                        className="block h-2.5 w-2.5 rounded-full border-2 border-[#E0405F] bg-[#E0405F]"
                    />
                </div>

                <div className="col-start-2 lg:col-start-2 lg:col-span-10 flex flex-col items-start text-left">
                    <h2 id="tentang-heading" className="scene-title text-[#F1ECDD] max-w-4xl">
                        {heading}
                    </h2>

                    <p
                        ref={bioRef}
                        className="mt-8 max-w-[64ch] text-[clamp(1.25rem,2vw,1.75rem)] leading-[1.55] text-[#F1ECDD]"
                    >
                        {bioText}
                    </p>

                    {realFacts.length > 0 && (
                        <ul
                            ref={factsRef}
                            className="mt-12 w-full stitch-divider pt-8 grid grid-cols-1 sm:grid-cols-3 gap-8"
                        >
                            {realFacts.map((fact) => (
                                <li key={fact.label} className="about-fact flex flex-col gap-1">
                                    <span className="font-display text-2xl sm:text-3xl font-bold text-[#F2B223]">
                                        {fact.value}
                                    </span>
                                    <span className="text-sm text-[#C9C3B0]">{fact.label}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
};

export default AboutSection;
