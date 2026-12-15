import { useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, BookOpen, Calendar, Clock } from 'lucide-react';
import { BackgroundAtmosphere } from '../components/ui/BackgroundAtmosphere';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { usePortfolioStore } from '../data/store';
import { formatDateByLocale, pickLocale } from '../lib/localize';
import { resolveRouteLocale, setDocumentMeta } from '../lib/seo';

export const ArticlesPage: FC<{ forcedLocale?: 'en' | 'id' }> = ({ forcedLocale }) => {
    const { locale: routeLocale } = useParams<{ locale?: string }>();
    const { data, locale, setLocale } = usePortfolioStore();
    const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
    const resolvedLocale = resolveRouteLocale(routeLocale, forcedLocale);

    useEffect(() => {
        if (resolvedLocale && resolvedLocale !== locale) {
            setLocale(resolvedLocale);
        }
    }, [resolvedLocale, locale, setLocale]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        setDocumentMeta({
            title: locale === 'id' ? 'Artikel — Fills Code' : 'Articles — Fills Code',
            description:
                locale === 'id'
                    ? 'Tulisan tentang engineering web, sistem desain, dan catatan proses membangun produk digital.'
                    : 'Writing on web engineering, design systems, and lessons from building digital products.',
        });
    }, [locale]);

    const publishedArticles = useMemo(() => {
        return data.articles
            .filter((a) => a.status === 'published')
            .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
    }, [data.articles]);

    const categories = useMemo(() => {
        const set = new Set<string>();
        publishedArticles.forEach((a) => {
            const cat = pickLocale(a.category, locale);
            if (cat) set.add(cat);
        });
        return Array.from(set);
    }, [publishedArticles, locale]);

    const filteredArticles = useMemo(() => {
        if (selectedCategory === 'ALL') return publishedArticles;
        return publishedArticles.filter((a) => pickLocale(a.category, locale) === selectedCategory);
    }, [publishedArticles, selectedCategory, locale]);

    const copy =
        locale === 'id'
            ? {
                  back: 'Kembali ke Beranda',
                  eyebrow: 'Catatan & Wawasan',
                  titleStart: 'Arsip ',
                  titleAccent: 'Artikel.',
                  subtitle:
                      'Tulisan tentang engineering web, sistem desain, dan catatan proses membangun produk digital.',
                  all: 'Semua',
                  minRead: 'mnt baca',
                  readMore: 'Baca selengkapnya',
                  empty: 'Belum ada artikel yang diterbitkan di kategori ini.',
              }
            : {
                  back: 'Back to Home',
                  eyebrow: 'Notes & Insights',
                  titleStart: 'Selected ',
                  titleAccent: 'Articles.',
                  subtitle: 'Writing on web engineering, design systems, and lessons from building digital products.',
                  all: 'All',
                  minRead: 'min read',
                  readMore: 'Read article',
                  empty: 'No published articles found in this category yet.',
              };

    return (
        <div className="relative min-h-screen bg-nila-900 text-kapas-100">
            <BackgroundAtmosphere />
            <SiteNavbar />

            <main className="relative z-10 pt-32 pb-24 sm:pt-40 sm:pb-32">
                <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-full border border-kapas-300/30 bg-kapas-100/[0.06] px-4 py-2 text-xs font-medium text-kapas-300 transition-all hover:border-kunyit-500/50 hover:text-kapas-100"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{copy.back}</span>
                    </Link>

                    <div className="mt-8 max-w-2xl">
                        <div className="inline-flex items-center gap-2 rounded-full border border-kapas-300/30 bg-kapas-100/[0.06] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-kunyit-500 mb-5">
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>{copy.eyebrow}</span>
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.05] text-kapas-100">
                            {copy.titleStart}
                            <span className="font-display font-bold text-kunyit-500">{copy.titleAccent}</span>
                        </h1>
                        <p className="mt-4 text-base sm:text-lg text-kapas-300 leading-relaxed">{copy.subtitle}</p>
                    </div>

                    {/* Category Filter */}
                    {categories.length > 0 && (
                        <div className="mt-10 flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setSelectedCategory('ALL')}
                                className={`rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                                    selectedCategory === 'ALL'
                                        ? 'bg-white text-tinta-900'
                                        : 'border border-kapas-300/30 bg-kapas-100/[0.06] text-kapas-300 hover:text-kapas-100'
                                }`}
                            >
                                {copy.all}
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                                        selectedCategory === cat
                                            ? 'bg-white text-tinta-900'
                                            : 'border border-kapas-300/30 bg-kapas-100/[0.06] text-kapas-300 hover:text-kapas-100'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Articles Grid */}
                    {filteredArticles.length === 0 ? (
                        <div className="mt-12 rounded-[26px] bg-nila-700 border border-kapas-300/30 p-12 text-center text-kapas-300">
                            {copy.empty}
                        </div>
                    ) : (
                        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredArticles.map((article, idx) => {
                                const slug = pickLocale(article.slug, locale) || article.id;
                                return (
                                    <motion.article
                                        key={article.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.45, delay: idx * 0.06 }}
                                        className="group flex flex-col overflow-hidden rounded-[24px] bg-nila-700 border border-kapas-300/30  transition-all"
                                    >
                                        {article.cover && (
                                            <Link
                                                to={`/articles/${slug}`}
                                                className="block aspect-[16/10] overflow-hidden bg-nila-900"
                                            >
                                                <img
                                                    src={article.cover}
                                                    alt={pickLocale(article.title, locale)}
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                                    loading="lazy"
                                                />
                                            </Link>
                                        )}

                                        <div className="flex flex-1 flex-col p-6">
                                            <div className="flex items-center justify-between gap-2 text-xs text-kapas-300">
                                                <span className="rounded-full border border-kunyit-500/30 bg-kunyit-500/10 px-3 py-0.5 font-medium text-kunyit-500">
                                                    {pickLocale(article.category, locale)}
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {article.readingTimeMinutes} {copy.minRead}
                                                </span>
                                            </div>

                                            <h2 className="mt-4 text-xl font-bold tracking-tight text-kapas-100 group-hover:text-kunyit-500 transition-colors">
                                                <Link to={`/articles/${slug}`}>
                                                    {pickLocale(article.title, locale)}
                                                </Link>
                                            </h2>

                                            <p className="mt-2.5 flex-1 text-sm text-kapas-300 leading-relaxed line-clamp-3">
                                                {pickLocale(article.excerpt, locale)}
                                            </p>

                                            <div className="mt-6 flex items-center justify-between border-t border-kapas-300/30 pt-4 text-xs text-kapas-300">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    {formatDateByLocale(article.publishedAt, locale)}
                                                </span>
                                                <Link
                                                    to={`/articles/${slug}`}
                                                    className="inline-flex items-center gap-1 font-medium text-kapas-100 hover:text-kunyit-500"
                                                >
                                                    <span>{copy.readMore}</span>
                                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </div>
                                        </div>
                                    </motion.article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            <SiteFooter />
        </div>
    );
};
