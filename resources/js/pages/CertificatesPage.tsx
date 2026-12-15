import { useEffect, useMemo } from 'react';
import type { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Award, Calendar, ExternalLink, ShieldCheck } from 'lucide-react';
import { BackgroundAtmosphere } from '../components/ui/BackgroundAtmosphere';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { usePortfolioStore } from '../data/store';
import { formatDateByLocale, pickLocale } from '../lib/localize';
import { resolveRouteLocale, setDocumentMeta } from '../lib/seo';

export const CertificatesPage: FC<{ forcedLocale?: 'en' | 'id' }> = ({ forcedLocale }) => {
  const { locale: routeLocale } = useParams<{ locale?: string }>();
  const { data, locale, setLocale } = usePortfolioStore();
  const resolvedLocale = resolveRouteLocale(routeLocale, forcedLocale);

  useEffect(() => {
    if (resolvedLocale && resolvedLocale !== locale) {
      setLocale(resolvedLocale);
    }
  }, [resolvedLocale, locale, setLocale]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setDocumentMeta({
      title: locale === 'id' ? 'Sertifikat — Fills Code' : 'Certificates — Fills Code',
      description:
        locale === 'id'
          ? 'Daftar sertifikasi terverifikasi di bidang pengembangan web, arsitektur cloud, dan desain produk.'
          : 'Verified certifications across web engineering, cloud architecture, and product design.',
    });
  }, [locale]);

  const certificates = useMemo(() => {
    return [...data.certificates].sort((a, b) => a.order - b.order);
  }, [data.certificates]);

  const copy =
    locale === 'id'
      ? {
          back: 'Kembali ke Beranda',
          eyebrow: 'Kredensial & Lisensi',
          titleStart: 'Sertifikat & ',
          titleAccent: 'Kredensial.',
          subtitle: 'Daftar sertifikasi terverifikasi di bidang pengembangan web, arsitektur cloud, dan desain produk.',
          issued: 'Diterbitkan',
          credentialId: 'ID Kredensial',
          verify: 'Verifikasi Kredensial',
          featured: 'Unggulan',
          empty: 'Belum ada sertifikat yang ditambahkan.',
        }
      : {
          back: 'Back to Home',
          eyebrow: 'Verified Credentials',
          titleStart: 'Certificates & ',
          titleAccent: 'Credentials.',
          subtitle: 'Verified certifications across web engineering, cloud architecture, and product design.',
          issued: 'Issued',
          credentialId: 'Credential ID',
          verify: 'Verify Credential',
          featured: 'Featured',
          empty: 'No certificates added yet.',
        };

  return (
    <div className="relative min-h-screen bg-[#08090D] text-[#F4F5FA]">
      <BackgroundAtmosphere />
      <SiteNavbar />

      <main className="relative z-10 pt-32 pb-24 sm:pt-40 sm:pb-32">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <Link
            to="/#about"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#A5A9B7] transition-all hover:border-[#8975FF]/50 hover:text-[#F4F5FA]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{copy.back}</span>
          </Link>

          <div className="mt-8 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#A99BFF] mb-5">
              <Award className="h-3.5 w-3.5" />
              <span>{copy.eyebrow}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.05] text-[#F4F5FA]">
              {copy.titleStart}
              <span className="italic font-serif font-normal text-gradient">
                {copy.titleAccent}
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#A5A9B7] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          {certificates.length === 0 ? (
            <div className="mt-12 rounded-[26px] glass-panel p-12 text-center text-[#A5A9B7]">
              {copy.empty}
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificates.map((cert, idx) => (
                <motion.article
                  key={cert.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="flex flex-col overflow-hidden rounded-[24px] glass-panel glass-panel-hover transition-all"
                >
                  {cert.image && (
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#12141C]">
                      <img
                        src={cert.image}
                        alt={pickLocale(cert.title, locale)}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                      {cert.featured && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-[#8975FF]/40 bg-[#08090D]/80 px-3 py-1 text-[11px] font-medium text-[#A99BFF] backdrop-blur-md">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {copy.featured}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    <div className="text-xs font-medium uppercase tracking-[0.12em] text-[#8ACBFF]">
                      {cert.issuer}
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-[#F4F5FA] leading-snug">
                      {pickLocale(cert.title, locale)}
                    </h2>
                    {cert.description && (
                      <p className="mt-2 text-sm text-[#A5A9B7] line-clamp-2">
                        {pickLocale(cert.description, locale)}
                      </p>
                    )}

                    <div className="mt-auto pt-5 space-y-2 border-t border-white/10 text-xs text-[#737989]">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#8975FF]" />
                        <span>
                          {copy.issued}: {formatDateByLocale(cert.issuedAt, locale)}
                        </span>
                      </div>
                      {cert.credentialId && (
                        <div className="truncate font-mono text-[11px] text-[#A5A9B7]">
                          {copy.credentialId}: {cert.credentialId}
                        </div>
                      )}
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#A99BFF] hover:text-[#F4F5FA]"
                        >
                          <span>{copy.verify}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};
