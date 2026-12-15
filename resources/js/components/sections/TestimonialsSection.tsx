import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Star, BadgeCheck, Quote, ShieldCheck } from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { usePinnedSection } from '../../motion/usePinnedSection';
import { pickLocale } from '../../lib/localize';

export const TestimonialsSection: React.FC = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const { data, locale } = usePortfolioStore();
    const rawTestimonials = data.testimonials ?? [];

    // Only show published testimonials with consent given
    const testimonials = rawTestimonials.filter((t) => t.status === 'published' && t.consentGiven !== false);

    const [activeIndex, setActiveIndex] = useState(0);
    const [direction, setDirection] = useState(1);

    const count = testimonials.length;
    const safeIndex = count > 0 ? activeIndex % count : 0;
    usePinnedSection(sectionRef, { end: '+=55%', deps: [count] });

    const goTo = useCallback(
        (nextIdx: number) => {
            if (count <= 1) return;
            const wrapped = ((nextIdx % count) + count) % count;
            setDirection(nextIdx > safeIndex ? 1 : -1);
            setActiveIndex(wrapped);
        },
        [count, safeIndex],
    );

    const handlePrev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);
    const handleNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            handlePrev();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            handleNext();
        }
    };

    // Hide entire section when no published/permitted testimonials exist (per PRD)
    if (count === 0) return null;

    const current = testimonials[safeIndex];
    const prevItem = count > 1 ? testimonials[(safeIndex - 1 + count) % count] : null;
    const nextItem = count > 1 ? testimonials[(safeIndex + 1) % count] : null;

    const copy =
        locale === 'id'
            ? {
                  eyebrow: 'Testimoni',
                  headingStart: 'Apa Kata Mereka Tentang ',
                  headingAccent: 'Karya Saya.',
                  subcopy: 'Umpan balik nyata dari klien, kolaborator, dan tim produk yang bekerja bersama kami.',
                  verified: 'Klien Terverifikasi',
                  prevLabel: 'Testimoni sebelumnya',
                  nextLabel: 'Testimoni berikutnya',
                  trustLabel: 'Dipercaya oleh kolaborator lintas sektor',
                  trustItems: ['Fintech & SaaS', 'Instansi Pemerintahan', 'UMKM & Enterprise', 'Creative Studio'],
              }
            : {
                  eyebrow: 'Testimonials',
                  headingStart: 'What People Say About ',
                  headingAccent: 'My Work.',
                  subcopy: 'Real feedback from people I have worked with.',
                  verified: 'Verified Client',
                  prevLabel: 'Previous testimonial',
                  nextLabel: 'Next testimonial',
                  trustLabel: 'Trusted across product & digital initiatives',
                  trustItems: ['Fintech & SaaS', 'Public Sector', 'Enterprise Web', 'Creative Branding'],
              };

    const renderAvatar = (item: any, sizeClass = 'h-12 w-12') => {
        if (item.avatar) {
            return (
                <img
                    src={item.avatar}
                    alt={item.name}
                    className={`${sizeClass} rounded-full object-cover border border-kapas-300/40`}
                    loading="lazy"
                />
            );
        }
        const initials = String(item.name || 'FC')
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
        return (
            <div
                className={`${sizeClass} flex items-center justify-center rounded-full border border-kapas-300/40 bg-kunyit-500/15 text-sm font-semibold text-kapas-100`}
                aria-hidden="true"
            >
                {initials}
            </div>
        );
    };

    return (
        <section
            id="testimonials"
            ref={sectionRef}
            aria-labelledby="testimonials-heading"
            onKeyDown={handleKeyDown}
            tabIndex={-1}
            className="relative py-20 sm:py-24 lg:py-28 scroll-mt-24 overflow-hidden outline-none"
        >
            {/* Benang thread seam behind the stage */}
            <div
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-px w-[680px] border-t border-dashed border-secang-500/25"
                aria-hidden="true"
            />

            <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
                {/* Centered Header */}
                <div className="pin-header mx-auto max-w-2xl text-center mb-12 sm:mb-14">
                    <div className="inline-flex items-center gap-2 rounded-full border border-kapas-300/30 bg-kapas-100/[0.06] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-kunyit-500 mb-5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F2B223]" />
                        {copy.eyebrow}
                    </div>
                    <h2
                        id="testimonials-heading"
                        className="text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-[-0.03em] leading-[1.05] text-kapas-100"
                    >
                        {copy.headingStart}
                        <span className="font-display font-bold text-kunyit-500">{copy.headingAccent}</span>
                    </h2>
                    <p className="mt-4 text-base sm:text-lg text-kapas-300 leading-relaxed">{copy.subcopy}</p>
                </div>

                {/* Carousel Stage */}
                <div className="pin-card relative flex items-center justify-center gap-6 lg:gap-8">
                    {/* Left Angled Side Card (Desktop) */}
                    {prevItem && count > 2 && (
                        <button
                            type="button"
                            onClick={handlePrev}
                            aria-label={copy.prevLabel}
                            className="hidden lg:flex w-[300px] shrink-0 flex-col justify-between rounded-[24px] bg-nila-700 border border-kapas-300/30 p-6 text-left opacity-45 scale-[0.88] transition-all duration-300 hover:opacity-70 hover:border-kunyit-500/40 cursor-pointer"
                            style={{ transform: 'perspective(1000px) rotateY(10deg) scale(0.88)' }}
                        >
                            <Quote className="h-6 w-6 text-kunyit-500/60 mb-3" />
                            <p className="line-clamp-3 text-sm text-kapas-300 leading-relaxed">
                                "{pickLocale(prevItem.quote, locale)}"
                            </p>
                            <div className="mt-5 flex items-center gap-3">
                                {renderAvatar(prevItem, 'h-9 w-9')}
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-kapas-100">{prevItem.name}</p>
                                    <p className="truncate text-xs text-kapas-300">
                                        {pickLocale(prevItem.role, locale)}
                                        {prevItem.company ? ` · ${prevItem.company}` : ''}
                                    </p>
                                </div>
                            </div>
                        </button>
                    )}

                    {/* Featured Center Quote Card */}
                    <div className="w-full max-w-[680px]">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.article
                                key={current.id || safeIndex}
                                initial={{ opacity: 0, x: direction * 28 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: direction * -28 }}
                                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                                drag={count > 1 ? 'x' : false}
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={0.15}
                                onDragEnd={(_, info) => {
                                    if (info.offset.x < -50) handleNext();
                                    else if (info.offset.x > 50) handlePrev();
                                }}
                                className="relative rounded-[6px] bg-nila-700 border border-kapas-300/30 p-7 sm:p-10"
                            >
                                {/* Top stitch highlight */}
                                <div
                                    className="pointer-events-none absolute inset-x-8 top-0 h-px border-t border-dashed border-kapas-300/30"
                                    aria-hidden="true"
                                />

                                {/* Top row: Quote mark + Stars + Verified badge */}
                                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-kunyit-500/15 border border-kunyit-500/30 text-kunyit-500">
                                            <Quote className="h-5 w-5" />
                                        </div>
                                        {typeof current.rating === 'number' &&
                                            current.rating > 0 &&
                                            (() => {
                                                const ratingVal = current.rating;
                                                return (
                                                    <div
                                                        className="flex items-center gap-1"
                                                        aria-label={`${ratingVal} out of 5 stars`}
                                                    >
                                                        {Array.from({ length: 5 }).map((_, idx) => (
                                                            <Star
                                                                key={idx}
                                                                className={`h-4 w-4 ${
                                                                    idx < ratingVal
                                                                        ? 'fill-kunyit-500 text-kunyit-500'
                                                                        : 'text-kapas-300/30'
                                                                }`}
                                                            />
                                                        ))}
                                                    </div>
                                                );
                                            })()}
                                    </div>

                                    {current.verified && (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#55D6A3]/30 bg-[#55D6A3]/10 px-3 py-1 text-xs font-medium text-[#55D6A3]">
                                            <BadgeCheck className="h-3.5 w-3.5" />
                                            {copy.verified}
                                        </span>
                                    )}
                                </div>

                                {/* Quote Text */}
                                <blockquote className="text-lg sm:text-xl lg:text-[1.35rem] font-normal leading-[1.65] text-kapas-100">
                                    “{pickLocale(current.quote, locale)}”
                                </blockquote>

                                {/* Author Footer */}
                                <div className="mt-8 flex items-center justify-between gap-4 border-t border-kapas-300/30 pt-6">
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        {renderAvatar(current, 'h-12 w-12')}
                                        <div className="min-w-0">
                                            <div className="font-semibold text-kapas-100 truncate">{current.name}</div>
                                            <div className="text-sm text-kapas-300 truncate">
                                                {pickLocale(current.role, locale)}
                                                {current.company ? (
                                                    <span className="text-kapas-300"> · {current.company}</span>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.article>
                        </AnimatePresence>
                    </div>

                    {/* Right Angled Side Card (Desktop) */}
                    {nextItem && count > 2 && (
                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label={copy.nextLabel}
                            className="hidden lg:flex w-[300px] shrink-0 flex-col justify-between rounded-[24px] bg-nila-700 border border-kapas-300/30 p-6 text-left opacity-45 scale-[0.88] transition-all duration-300 hover:opacity-70 hover:border-kunyit-500/40 cursor-pointer"
                            style={{ transform: 'perspective(1000px) rotateY(-10deg) scale(0.88)' }}
                        >
                            <Quote className="h-6 w-6 text-kunyit-500/60 mb-3" />
                            <p className="line-clamp-3 text-sm text-kapas-300 leading-relaxed">
                                "{pickLocale(nextItem.quote, locale)}"
                            </p>
                            <div className="mt-5 flex items-center gap-3">
                                {renderAvatar(nextItem, 'h-9 w-9')}
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-kapas-100">{nextItem.name}</p>
                                    <p className="truncate text-xs text-kapas-300">
                                        {pickLocale(nextItem.role, locale)}
                                        {nextItem.company ? ` · ${nextItem.company}` : ''}
                                    </p>
                                </div>
                            </div>
                        </button>
                    )}
                </div>

                {/* Controls: Prev / Dots / Next */}
                {count > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-5">
                        <button
                            type="button"
                            onClick={handlePrev}
                            aria-label={copy.prevLabel}
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-nila-700 border border-kapas-300/30 text-kapas-100 transition-all hover:-translate-y-0.5 hover:border-kunyit-500/50 focus-visible:outline-2 focus-visible:outline-[#F2B223] focus-visible:outline-offset-2 cursor-pointer"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>

                        <div className="flex items-center gap-2" role="tablist" aria-label="Testimonials">
                            {testimonials.map((item, idx) => {
                                const isActive = idx === safeIndex;
                                return (
                                    <button
                                        key={item.id || idx}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        aria-label={`Testimonial ${idx + 1}`}
                                        onClick={() => goTo(idx)}
                                        className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                                            isActive ? 'w-8 bg-kunyit-500' : 'w-2.5 bg-white/20 hover:bg-white/40'
                                        }`}
                                    />
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label={copy.nextLabel}
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-nila-700 border border-kapas-300/30 text-kapas-100 transition-all hover:-translate-y-0.5 hover:border-kunyit-500/50 focus-visible:outline-2 focus-visible:outline-[#F2B223] focus-visible:outline-offset-2 cursor-pointer"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
                )}

                {/* Bottom Trust Strip */}
                <div className="pin-card mt-12 mx-auto max-w-4xl rounded-2xl border border-kapas-300/30 bg-kapas-100/[0.04] px-6 py-4">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-kapas-300">
                            <ShieldCheck className="h-4 w-4 text-kunyit-500" />
                            <span>{copy.trustLabel}</span>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-kapas-300">
                            {copy.trustItems.map((label) => (
                                <span key={label} className="flex items-center gap-2">
                                    <span className="h-1 w-1 rounded-full bg-[#5b72d6]" />
                                    {label}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
