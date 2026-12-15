import { useMemo, useRef } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { usePinnedSection } from '../../motion/usePinnedSection';
import { GlassPanel } from '../ui/GlassPanel';
import { SectionHeading } from '../ui/SectionHeading';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const ArticlesSection: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale, data } = usePortfolioStore();
  const isId = locale === 'id';

  const publishedArticles = useMemo(() => {
    const raw = data?.articles ?? [];
    return raw.filter((item) => item.status === 'published');
  }, [data?.articles]);

  const displayedArticles = publishedArticles.slice(0, 3);
  usePinnedSection(sectionRef, { end: '+=55%', deps: [displayedArticles.length] });

  // Section-level motion: SplitText heading reveal for the header (non-pin).
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      const heading = section.querySelector<HTMLElement>('.pin-header h2');
      if (!heading) return;
      const split = new SplitText(heading, { type: 'words' });
      gsap.from(split.words, {
        yPercent: 100,
        opacity: 0,
        stagger: 0.04,
        ease: 'power3.out',
        duration: 0.7,
        scrollTrigger: { trigger: heading, start: 'top 80%', once: true },
      });

      return () => {
        split.revert();
      };
    },
    { scope: sectionRef }
  );

  if (publishedArticles.length === 0) {
    return null;
  }

  return (
    <section
      id="articles"
      ref={sectionRef}
      className="relative z-10 py-20 md:py-28 scroll-mt-24"
    >
      <div className="mx-auto w-[min(100%-32px,1320px)]">
        <div className="pin-header">
          <SectionHeading
          eyebrow={isId ? 'Catatan & Wawasan' : 'Notes & Insights'}
          title={isId ? 'Ide yang layak dibagikan.' : 'Ideas worth sharing.'}
          accentWord={isId ? 'dibagikan.' : 'sharing.'}
          subtitle={
            isId
              ? 'Tulisan seputar rekayasa frontend, sistem desain, dan proses membangun produk digital.'
              : 'Writing on frontend engineering, design systems, and the craft of shipping digital products.'
          }
          action={
            <Link
              to="/articles"
              className="group inline-flex items-center gap-2 rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.68)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F4F5FA] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(137,117,255,0.45)] hover:bg-[rgba(137,117,255,0.16)] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation"
            >
              <span>{isId ? 'Semua Artikel' : 'View All Articles'}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          }
        />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayedArticles.map((article, idx) => {
            const slug = article.slug?.[locale] || article.slug?.en || article.id || `article-${idx + 1}`;
            const title = article.title?.[locale] || article.title?.en || 'Untitled';
            const category = article.category?.[locale] || article.category?.en || (isId ? 'Catatan' : 'Notes');
            const excerpt = article.excerpt?.[locale] || article.excerpt?.en || '';
            const cover = article.cover;
            const readTime = article.readingTimeMinutes
              ? `${article.readingTimeMinutes} ${isId ? 'menit baca' : 'min read'}`
              : isId
              ? '4 menit baca'
              : '4 min read';
            const date = article.publishedAt || '';

            return (
              <div key={slug} className="pin-card">
                <Link to={`/articles/${slug}`} className="group block h-full">
                  <GlassPanel
                    hoverable
                    as="article"
                    className="h-full p-4 flex flex-col justify-between gap-5"
                  >
                    <div>
                      {cover && (
                        <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-[#12141C]">
                          <img
                            src={cover}
                            alt={title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            loading="lazy"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 text-xs text-[#9CA3AF]">
                        <span className="rounded-full border border-[rgba(137,117,255,0.28)] bg-[rgba(137,117,255,0.12)] px-2.5 py-0.5 text-[11px] font-medium text-[#A99BFF]">
                          {category}
                        </span>
                        {date && <span>{date}</span>}
                      </div>

                      <h3 className="mt-3 text-lg font-bold leading-snug tracking-tight text-[#F4F5FA] transition-colors group-hover:text-[#A99BFF]">
                        {title}
                      </h3>

                      {excerpt && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#A1A8B8]">
                          {excerpt}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-[rgba(235,239,255,0.08)] pt-3.5 text-xs text-[#9CA3AF]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{readTime}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#F4F5FA] group-hover:text-[#A99BFF]">
                        <span className="relative">
                          {isId ? 'Baca' : 'Read'}
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-[#A99BFF] transition-transform duration-300 group-hover:scale-x-100"
                          />
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </GlassPanel>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ArticlesSection;
