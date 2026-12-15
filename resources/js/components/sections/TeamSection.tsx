import { useMemo, useRef } from 'react';
import type { FC } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { usePortfolioStore } from '../../data/store';
import { useMotionMode } from '../../motion/motionMode';
import { pickLocale } from '../../lib/localize';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function seededScatter(index: number) {
    const seed = Math.sin((index + 1) * 9301 + 49297) * 233280;
    const frac = seed - Math.floor(seed);
    const angle = (frac - 0.5) * 28; // -14deg .. +14deg
    const x = ((index % 3) - 1) * 18;
    const y = (((index + 1) % 3) - 1) * 14;
    return { angle, x, y };
}

export const TeamSection: FC = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const { data, locale } = usePortfolioStore();
    const { mode } = useMotionMode();
    const isId = locale === 'id';

    const skillGroups = useMemo(() => {
        return [...(data?.skillGroups ?? [])]
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((group) => ({
                id: group.id,
                title: pickLocale(group.title, locale),
                skills: (group.skills ?? []).map((s) => s.name).filter(Boolean),
            }));
    }, [data?.skillGroups, locale]);

    const members = useMemo(() => {
        const raw = data?.team ?? [];
        if (raw.length > 0) return raw.slice(0, 2);
        return [
            {
                id: 'fills' as const,
                name: 'Fills' as const,
                role: { en: 'Product Designer & Frontend Creative', id: 'Desainer Produk & Frontend Kreatif' },
                bio: { en: '', id: '' },
                portrait: '/assets/image/fills.webp',
                socials: [],
                specialties: [],
            },
            {
                id: 'saxs' as const,
                name: 'Saxs' as const,
                role: { en: 'Full-Stack Engineer & Motion Architect', id: 'Full-Stack Engineer & Arsitek Motion' },
                bio: { en: '', id: '' },
                portrait: '/assets/image/saxs.webp',
                socials: [],
                specialties: [],
            },
        ];
    }, [data?.team]);

    useGSAP(
        () => {
            const sectionEl = sectionRef.current;
            if (!sectionEl) return;

            const chips = Array.from(sectionEl.querySelectorAll<HTMLElement>('.skill-weave-chip'));
            const titles = Array.from(sectionEl.querySelectorAll<HTMLElement>('.skill-group-title'));
            const rows = Array.from(sectionEl.querySelectorAll<HTMLElement>('.skill-group-row'));

            if (mode === 'still') {
                gsap.set(chips, { x: 0, y: 0, rotation: 0, autoAlpha: 1 });
                gsap.set(titles, { yPercent: 0, autoAlpha: 1 });
                gsap.set(rows, { clipPath: 'inset(0 0 0% 0)' });
                return;
            }

            if (mode === 'full') {
                chips.forEach((chip, idx) => {
                    const { angle, x, y } = seededScatter(idx);
                    gsap.set(chip, { x, y, rotation: angle });
                });
                gsap.set(titles, { yPercent: 100, autoAlpha: 0 });

                const tl = gsap.timeline({
                    scrollTrigger: {
                        trigger: sectionEl,
                        start: 'top top',
                        end: '+=180%',
                        pin: true,
                        scrub: 1,
                        anticipatePin: 1,
                        invalidateOnRefresh: true,
                    },
                });

                // 0..35% stays scattered; 35..80% weaves into neat rows; 80..100% category titles enter
                tl.to(
                    chips,
                    {
                        x: 0,
                        y: 0,
                        rotation: 0,
                        stagger: 0.015,
                        duration: 0.45,
                        ease: 'power3.out',
                    },
                    0.35,
                ).to(
                    titles,
                    {
                        yPercent: 0,
                        autoAlpha: 1,
                        stagger: 0.04,
                        duration: 0.2,
                        ease: 'expo.out',
                    },
                    0.8,
                );
                return;
            }

            // Lite mode: unpinned Tenun reveal per category row
            gsap.set(chips, { x: 0, y: 0, rotation: 0 });
            gsap.set(titles, { yPercent: 0, autoAlpha: 1 });
            rows.forEach((row, idx) => {
                gsap.fromTo(
                    row,
                    { clipPath: 'inset(0 0 100% 0)' },
                    {
                        clipPath: 'inset(0 0 0% 0)',
                        duration: 0.9,
                        delay: idx * 0.06,
                        ease: 'expo.out',
                        scrollTrigger: {
                            trigger: row,
                            start: 'top 85%',
                            once: true,
                        },
                    },
                );
            });
        },
        { scope: sectionRef, dependencies: [mode, skillGroups.length, locale] },
    );

    return (
        <section
            id="keahlian"
            ref={sectionRef}
            aria-labelledby="keahlian-heading"
            className="relative z-20 bg-[#121A4F] py-[var(--section-py)] scroll-mt-24 overflow-x-clip"
        >
            <div className="weave-grid">
                <div className="col-start-2 lg:col-start-2 lg:col-span-11 flex flex-col items-start text-left">
                    <h2 id="keahlian-heading" className="scene-title text-[#F1ECDD]">
                        {isId ? 'Keahlian & Tim' : 'Skills & Team'}
                    </h2>

                    {/* Skills grouped by category */}
                    {skillGroups.length > 0 && (
                        <div className="mt-12 w-full">
                            {skillGroups.map((group) => (
                                <div
                                    key={group.id}
                                    className="skill-group-row stitch-divider py-6 grid grid-cols-1 lg:grid-cols-11 gap-4 lg:gap-8 items-start"
                                >
                                    <div className="lg:col-span-4 overflow-hidden">
                                        <h3 className="skill-group-title font-display text-lg sm:text-xl font-bold text-[#F1ECDD]">
                                            {group.title}
                                        </h3>
                                    </div>

                                    <ul className="lg:col-span-7 flex flex-wrap gap-2.5">
                                        {group.skills.map((skill) => (
                                            <li key={skill} className="skill-weave-chip weave-chip">
                                                {skill}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Team profiles: Fills & Saxs */}
                    <div className="mt-14 w-full stitch-divider pt-12 grid grid-cols-1 md:grid-cols-2 gap-10">
                        {members.map((member, idx) => {
                            const roleText = pickLocale(member.role, locale);
                            const bioText = pickLocale(member.bio, locale);
                            const fallbackSrc = idx === 0 ? '/assets/image/fills.webp' : '/assets/image/saxs.webp';
                            const portraitSrc = member.portrait
                                ? member.portrait.replace(/\.png$/, '.webp')
                                : fallbackSrc;

                            return (
                                <article key={member.id || member.name} className="flex flex-col items-start text-left">
                                    <div className="w-full aspect-[3/2] overflow-hidden bg-[#1F2E8C] rounded-none">
                                        <img
                                            src={portraitSrc}
                                            alt={`${member.name} — ${roleText}`}
                                            width={900}
                                            height={600}
                                            loading="lazy"
                                            className="h-full w-full object-cover object-top rounded-none"
                                        />
                                    </div>

                                    <h3 className="mt-5 font-display text-2xl font-bold text-[#F1ECDD]">
                                        {member.name}
                                    </h3>
                                    {roleText && (
                                        <p className="mt-1 text-sm font-semibold text-[#F2B223]">{roleText}</p>
                                    )}
                                    {bioText && (
                                        <p className="mt-3 max-w-[56ch] text-[var(--text-base)] text-[#C9C3B0]">
                                            {bioText}
                                        </p>
                                    )}

                                    {member.socials && member.socials.length > 0 && (
                                        <ul className="mt-4 flex flex-wrap gap-5">
                                            {member.socials.map((soc) => (
                                                <li key={soc.label}>
                                                    <a
                                                        href={soc.href}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="thread-link text-sm text-[#F1ECDD]"
                                                    >
                                                        {soc.label}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default TeamSection;
