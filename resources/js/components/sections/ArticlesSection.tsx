import { useMemo } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolioStore } from '../../data/store';
import { formatDateByLocale, pickLocale } from '../../lib/localize';

export const ArticlesSection: FC = () => {
    const { locale, data } = usePortfolioStore();
    const isId = locale === 'id';

    const publishedArticles = useMemo(() => {
        return (data?.articles ?? []).filter((item) => item.status === 'published');
    }, [data?.articles]);

    const displayedArticles = publishedArticles.slice(0, 4);

    if (publishedArticles.length === 0) {
        return null;
    }

    return (
        <section
            id="artikel"
            aria-labelledby="artikel-heading"
            className="relative z-20 bg-[#121A4F] py-[var(--section-py)] scroll-mt-24"
        >
            <div className="weave-grid">
                <div className="col-start-2 lg:col-start-2 lg:col-span-11 flex flex-col items-start text-left">
                    <div className="w-full flex flex-wrap items-end justify-between gap-6">
                        <h2 id="artikel-heading" className="scene-title text-[#F1ECDD]">
                            {isId ? 'Catatan & Artikel' : 'Notes & Articles'}
                        </h2>
                        <Link to="/articles" className="thread-link text-[#F1ECDD] font-semibold">
                            {isId ? 'Semua artikel' : 'All articles'}
                        </Link>
                    </div>

                    <ul className="mt-12 w-full">
                        {displayedArticles.map((article, idx) => {
                            const slug = pickLocale(article.slug, locale) || article.id || `article-${idx + 1}`;
                            const title = pickLocale(article.title, locale);
                            const excerpt = pickLocale(article.excerpt, locale);
                            const category = pickLocale(article.category, locale);
                            const dateText = article.publishedAt ? formatDateByLocale(article.publishedAt, locale) : '';
                            const readTime = article.readingTimeMinutes
                                ? `${article.readingTimeMinutes} ${isId ? 'menit baca' : 'min read'}`
                                : '';

                            return (
                                <li key={slug} className="stitch-divider py-8 first:pt-8">
                                    <article className="grid grid-cols-1 lg:grid-cols-11 gap-4 lg:gap-8 items-start">
                                        <div className="lg:col-span-3 flex flex-col gap-1 text-sm text-[#C9C3B0]">
                                            {category && (
                                                <span className="font-semibold text-[#F1ECDD]">{category}</span>
                                            )}
                                            {(dateText || readTime) && (
                                                <span>{[dateText, readTime].filter(Boolean).join(', ')}</span>
                                            )}
                                        </div>

                                        <div className="lg:col-span-6">
                                            <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug text-[#F1ECDD]">
                                                <Link
                                                    to={`/articles/${slug}`}
                                                    className="hover:text-[#F2B223] transition-colors"
                                                >
                                                    {title}
                                                </Link>
                                            </h3>
                                            {excerpt && (
                                                <p className="mt-2 max-w-[60ch] text-[var(--text-base)] text-[#C9C3B0]">
                                                    {excerpt}
                                                </p>
                                            )}
                                        </div>

                                        <div className="lg:col-span-2 flex lg:justify-end">
                                            <Link to={`/articles/${slug}`} className="thread-link text-[#F1ECDD]">
                                                {isId ? 'Baca' : 'Read'}
                                            </Link>
                                        </div>
                                    </article>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
    );
};

export default ArticlesSection;
