import { useEffect, useMemo } from 'react';
import type { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Calendar, Code2, ExternalLink, Layers, User } from 'lucide-react';
import { BackgroundAtmosphere } from '../components/ui/BackgroundAtmosphere';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { usePortfolioStore } from '../data/store';
import { pickLocale } from '../lib/localize';
import { MarkdownRenderer } from '../lib/markdown';
import { resolveRouteLocale, setDocumentMeta } from '../lib/seo';

export const ProjectDetailPage: FC<{ forcedLocale?: 'en' | 'id' }> = ({ forcedLocale }) => {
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

    const project = useMemo(() => {
        return data.projects.find(
            (p) =>
                p.slug.en === slug ||
                p.slug.id === slug ||
                p.id === slug ||
                (slug ? p.id === `proj-${slug}` || p.slug.en.startsWith(`${slug}-`) : false),
        );
    }, [data.projects, slug]);

    useEffect(() => {
        if (project) {
            setDocumentMeta({
                title: `${pickLocale(project.title, locale)} — Fills Code`,
                description: pickLocale(project.summary, locale) || pickLocale(data.settings.seoDescription, locale),
            });
        } else {
            setDocumentMeta({
                title: locale === 'id' ? 'Proyek Tidak Ditemukan — Fills Code' : 'Project Not Found — Fills Code',
                description:
                    locale === 'id'
                        ? 'Proyek yang Anda cari tidak tersedia atau telah dipindahkan.'
                        : 'The project you are looking for is unavailable or has been moved.',
            });
        }
    }, [project, locale, data.settings.seoDescription]);

    const copy =
        locale === 'id'
            ? {
                  back: 'Kembali ke Karya',
                  notFoundTitle: 'Proyek Tidak Ditemukan',
                  notFoundDesc: 'Proyek yang Anda cari tidak tersedia atau telah dipindahkan.',
                  liveDemo: 'Lihat Live Demo',
                  repo: 'Lihat Repository',
                  client: 'Klien',
                  year: 'Tahun',
                  techStack: 'Tech Stack',
                  gallery: 'Galeri Visual',
                  statusMap: {
                      published: 'Selesai',
                      concept: 'Konsep',
                      'in-progress': 'Dalam Pengembangan',
                  },
              }
            : {
                  back: 'Back to Work',
                  notFoundTitle: 'Project Not Found',
                  notFoundDesc: 'The project you are looking for is unavailable or has been moved.',
                  liveDemo: 'Live Preview',
                  repo: 'Source Code',
                  client: 'Client',
                  year: 'Year',
                  techStack: 'Tech Stack',
                  gallery: 'Project Gallery',
                  statusMap: {
                      published: 'Published',
                      concept: 'Concept',
                      'in-progress': 'In Progress',
                  },
              };

    return (
        <div className="relative min-h-screen bg-nila-900 text-kapas-100">
            <BackgroundAtmosphere />
            <SiteNavbar />

            <main className="relative z-10 pt-32 pb-24 sm:pt-40 sm:pb-32">
                <div className="mx-auto max-w-[1060px] px-5 sm:px-8">
                    <Link
                        to="/#work"
                        className="inline-flex items-center gap-2 rounded-full border border-kapas-300/30 bg-kapas-100/[0.06] px-4 py-2 text-xs font-medium text-kapas-300 transition-all hover:border-kunyit-500/50 hover:text-kapas-100"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{copy.back}</span>
                    </Link>

                    {!project ? (
                        <div className="mt-12 rounded-[28px] bg-nila-700 border border-kapas-300/30 p-12 text-center">
                            <h1 className="text-3xl font-bold text-kapas-100">{copy.notFoundTitle}</h1>
                            <p className="mt-3 text-kapas-300">{copy.notFoundDesc}</p>
                            <Link
                                to="/#work"
                                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-tinta-900"
                            >
                                {copy.back}
                            </Link>
                        </div>
                    ) : (
                        <motion.article
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            className="mt-8 space-y-10"
                        >
                            {/* Header */}
                            <header className="space-y-5">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-kunyit-500/35 bg-kunyit-500/10 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.12em] text-kunyit-500">
                                        <Layers className="h-3.5 w-3.5" />
                                        {pickLocale(project.category, locale)}
                                    </span>

                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium ${
                                            project.status === 'published'
                                                ? 'border-[#55D6A3]/30 bg-[#55D6A3]/10 text-[#55D6A3]'
                                                : 'border-amber-400/30 bg-amber-400/10 text-amber-200'
                                        }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${
                                                project.status === 'published' ? 'bg-[#55D6A3]' : 'bg-amber-300'
                                            }`}
                                        />
                                        {copy.statusMap[project.status] || project.status}
                                    </span>
                                </div>

                                <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.06] text-kapas-100">
                                    {pickLocale(project.title, locale)}
                                </h1>

                                <p className="max-w-3xl text-lg sm:text-xl text-kapas-300 leading-relaxed">
                                    {pickLocale(project.summary, locale)}
                                </p>

                                {/* Meta & Actions Row */}
                                <div className="flex flex-wrap items-center justify-between gap-5 pt-3 border-t border-kapas-300/30">
                                    <div className="flex flex-wrap items-center gap-6 text-sm text-kapas-300">
                                        {project.year && (
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-kunyit-500" />
                                                <span className="text-kapas-300">{copy.year}:</span>
                                                <span className="font-medium text-kapas-100">{project.year}</span>
                                            </div>
                                        )}
                                        {project.client && (
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4 text-kunyit-500" />
                                                <span className="text-kapas-300">{copy.client}:</span>
                                                <span className="font-medium text-kapas-100">{project.client}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        {project.href && (
                                            <a
                                                href={project.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-tinta-900 transition-transform hover:-translate-y-0.5"
                                            >
                                                <span>{copy.liveDemo}</span>
                                                <ArrowUpRight className="h-4 w-4" />
                                            </a>
                                        )}
                                        {project.repoHref && (
                                            <a
                                                href={project.repoHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 rounded-full border border-kapas-300/30 bg-kapas-100/[0.06] px-5 py-2.5 text-sm font-medium text-kapas-100 transition-colors hover:border-kunyit-500/50"
                                            >
                                                <Code2 className="h-4 w-4" />
                                                <span>{copy.repo}</span>
                                                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </header>

                            {/* Cover Image */}
                            {project.cover && (
                                <div className="overflow-hidden rounded-[26px] border border-kapas-300/30 bg-nila-900 shadow-2xl">
                                    <img
                                        src={project.cover}
                                        alt={pickLocale(project.title, locale)}
                                        className="aspect-[16/10] w-full object-cover"
                                    />
                                </div>
                            )}

                            {/* Tech Stack */}
                            {project.tags.length > 0 && (
                                <div className="rounded-[22px] bg-nila-700 border border-kapas-300/30 p-6">
                                    <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-kapas-300 mb-3.5">
                                        {copy.techStack}
                                    </h2>
                                    <div className="flex flex-wrap gap-2">
                                        {project.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full border border-kapas-300/30 bg-kapas-100/[0.06] px-3.5 py-1.5 text-xs font-medium text-kapas-100"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Case Study Body (Markdown) */}
                            <div className="rounded-[28px] bg-nila-700 border border-kapas-300/30 p-7 sm:p-10">
                                <MarkdownRenderer content={pickLocale(project.description, locale)} />
                            </div>

                            {/* Gallery */}
                            {project.gallery && project.gallery.length > 0 && (
                                <div className="space-y-4">
                                    <h2 className="text-xl font-bold text-kapas-100">{copy.gallery}</h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        {project.gallery.map((imgUrl, idx) => (
                                            <div
                                                key={`${imgUrl}-${idx}`}
                                                className="overflow-hidden rounded-2xl border border-kapas-300/30 bg-nila-900"
                                            >
                                                <img
                                                    src={imgUrl}
                                                    alt={`${pickLocale(project.title, locale)} gallery ${idx + 1}`}
                                                    className="aspect-[16/10] w-full object-cover"
                                                    loading="lazy"
                                                />
                                            </div>
                                        ))}
                                    </div>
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
