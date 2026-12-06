import { useEffect, useMemo } from 'react';
import type { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Calendar, Clock, Tag, User } from 'lucide-react';
import { BackgroundAtmosphere } from '../components/ui/BackgroundAtmosphere';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { usePortfolioStore } from '../data/store';
import { formatDateByLocale, pickLocale } from '../lib/localize';
import { MarkdownRenderer } from '../lib/markdown';
import { resolveRouteLocale, setDocumentMeta } from '../lib/seo';

export const ArticleDetailPage: FC<{ forcedLocale?: 'en' | 'id' }> = ({ forcedLocale }) => {
  const { slug, locale: routeLocale } = useParams<{ slug: string; locale?: string }>();
  const { data, locale, setLocale } = usePortfolioStore();
  const resolvedLocale = resolveRouteLocale(routeLocale, forcedLocale);

  useEffect(() => {
    if (resolvedLocale && resolvedLocale !== locale) {
      setLocale(resolvedLocale);
    }
  }, [resolvedLocale, locale, setLocale]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug]);

  const article = useMemo(() => {
    return data.articles.find(
      (a) =>
        a.status === 'published' &&
        (a.slug.en === slug || a.slug.id === slug || a.id === slug)
    );
  }, [data.articles, slug]);

  useEffect(() => {
    if (article) {
      setDocumentMeta({
        title: `${pickLocale(article.title, locale)} — Fills Code`,
        description:
          pickLocale(article.excerpt, locale) ||
          pickLocale(data.settings.seoDescription, locale),
      });
    } else {
      setDocumentMeta({
        title:
          locale === 'id'
            ? 'Artikel Tidak Ditemukan — Fills Code'
            : 'Article Not Found — Fills Code',
        description:
          locale === 'id'
            ? 'Artikel yang Anda cari belum diterbitkan atau tidak tersedia.'
            : 'The article you are looking for is not published or unavailable.',
      });
    }
  }, [article, locale, data.settings.seoDescription]);

  const copy =
    locale === 'id'
      ? {
          back: 'Kembali ke Artikel',
          minRead: 'mnt baca',
          notFoundTitle: 'Artikel Tidak Ditemukan',
          notFoundDesc: 'Artikel yang Anda cari belum diterbitkan atau tidak tersedia.',
        }
      : {
          back: 'Back to Articles',
          minRead: 'min read',
          notFoundTitle: 'Article Not Found',
          notFoundDesc: 'The article you are looking for is not published or unavailable.',
        };

  return (
    <div className="relative min-h-screen bg-[#08090D] text-[#F4F5FA]">
      <BackgroundAtmosphere />
      <SiteNavbar />

      <main className="relative z-10 pt-32 pb-24 sm:pt-40 sm:pb-32">
        <div className="mx-auto max-w-[860px] px-5 sm:px-8">
          <Link
            to="/articles"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#A5A9B7] transition-all hover:border-[#8975FF]/50 hover:text-[#F4F5FA]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{copy.back}</span>
          </Link>

          {!article ? (
            <div className="mt-12 rounded-[28px] glass-panel p-12 text-center">
              <h1 className="text-3xl font-bold text-[#F4F5FA]">{copy.notFoundTitle}</h1>
              <p className="mt-3 text-[#A5A9B7]">{copy.notFoundDesc}</p>
              <Link
                to="/articles"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#08090D]"
              >
                {copy.back}
              </Link>
            </div>
          ) : (
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 space-y-8"
            >
              <header className="space-y-5">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#A5A9B7]">
                  <span className="rounded-full border border-[#8975FF]/35 bg-[#8975FF]/10 px-3.5 py-1 font-medium uppercase tracking-[0.12em] text-[#A99BFF]">
                    {pickLocale(article.category, locale)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#8975FF]" />
                    {formatDateByLocale(article.publishedAt, locale)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#668BFF]" />
                    {article.readingTimeMinutes} {copy.minRead}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-[#8ACBFF]" />
                    {article.author}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[#F4F5FA]">
                  {pickLocale(article.title, locale)}
                </h1>

                <p className="text-lg text-[#A5A9B7] leading-relaxed">
                  {pickLocale(article.excerpt, locale)}
                </p>
              </header>

              {article.cover && (
                <div className="overflow-hidden rounded-[24px] border border-white/15 bg-[#12141C]">
                  <img
                    src={article.cover}
                    alt={pickLocale(article.title, locale)}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}

              <div className="rounded-[28px] glass-panel p-7 sm:p-10">
                <MarkdownRenderer content={pickLocale(article.content, locale)} />
              </div>

              {article.tags && article.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <Tag className="h-4 w-4 text-[#737989] mr-1" />
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs text-[#A5A9B7]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </motion.article>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};
