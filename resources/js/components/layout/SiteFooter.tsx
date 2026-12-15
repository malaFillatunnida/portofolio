import { useMemo } from 'react';
import type { FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { GlassPanel } from '../ui/GlassPanel';

const CURRENT_YEAR = new Date().getFullYear();

export const SiteFooter: FC = () => {
  const { locale, data } = usePortfolioStore();
  const location = useLocation();
  const navigate = useNavigate();

  const currentLocale: 'en' | 'id' = locale === 'id' ? 'id' : 'en';
  const currentYear = CURRENT_YEAR;

  const hasPublishedArticles = useMemo(() => {
    const list = data?.articles ?? [];
    return list.some((item) => item.status === 'published');
  }, [data?.articles]);

  const activeSocials = useMemo(() => {
    const fallback = [
      { label: 'Gmail', href: 'mailto:admin@fillscode.tech' },
      { label: 'Instagram', href: 'https://instagram.com/fills_code' },
      { label: 'Facebook', href: 'https://facebook.com/fillscode' },
      { label: 'Website', href: 'https://fillscode.tech' },
      { label: 'GitHub', href: 'https://github.com/malaFillatunnida' },
    ];
    const list = (data?.settings?.socials ?? []).filter((s) => {
      const href = (s.href || '').toLowerCase();
      return Boolean(href) && !href.startsWith('tel:') && !href.includes('wa.me') && !href.includes('whatsapp');
    });
    if (list.length === 0) return fallback;
    const hasEmail = list.some((s) => (s.href || '').startsWith('mailto:'));
    return hasEmail ? list : [{ label: 'Gmail', href: 'mailto:admin@fillscode.tech' }, ...list];
  }, [data?.settings?.socials]);

  const navLinks = useMemo(() => {
    const links = [
      { id: 'home', label: currentLocale === 'id' ? 'Beranda' : 'Home' },
      { id: 'work', label: currentLocale === 'id' ? 'Karya' : 'Work' },
      { id: 'about', label: currentLocale === 'id' ? 'Tentang' : 'About' },
    ];
    if (hasPublishedArticles) {
      links.push({
        id: 'articles',
        label: currentLocale === 'id' ? 'Artikel' : 'Article',
      });
    }
    links.push({
      id: 'contact',
      label: currentLocale === 'id' ? 'Kontak' : 'Contact',
    });
    return links;
  }, [hasPublishedArticles, currentLocale]);

  const isHomeRoute =
    location.pathname === '/' || location.pathname === '/en' || location.pathname === '/id';

  const scrollToSection = (id: string) => {
    if (!isHomeRoute) {
      navigate(`/#${id}`);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 mt-20 border-t border-[rgba(235,239,255,0.10)] bg-[#06070B] overflow-hidden">
      {/* Subtle ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-56 w-[680px] -translate-x-1/2 rounded-full bg-[#8975FF]/14 blur-[110px]"
      />

      <div className="mx-auto w-[min(100%-32px,1320px)] py-16 md:py-20">
        {/* 1. CTA Band */}
        <GlassPanel
          variant="strong"
          className="mb-14 px-6 py-8 sm:px-10 sm:py-11 flex flex-col gap-6 md:flex-row md:items-center md:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A99BFF] mb-2.5">
              {currentLocale === 'id' ? 'Mari Berkolaborasi' : 'Next Chapter'}
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.03em] text-[#F4F5FA] leading-tight">
              {currentLocale === 'id' ? (
                <>
                  Punya ide? Mari bangun sesuatu yang{' '}
                  <span
                    className="italic font-normal bg-gradient-to-r from-[#8A75FF] via-[#668BFF] to-[#9BC8FF] bg-clip-text text-transparent pr-1"
                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                  >
                    bermakna.
                  </span>
                </>
              ) : (
                <>
                  Have an idea? Let’s build something{' '}
                  <span
                    className="italic font-normal bg-gradient-to-r from-[#8A75FF] via-[#668BFF] to-[#9BC8FF] bg-clip-text text-transparent pr-1"
                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                  >
                    meaningful.
                  </span>
                </>
              )}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F4F5FA] px-6 py-3.5 text-sm font-semibold text-[#08090D] shadow-[0_0_28px_rgba(137,117,255,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_36px_rgba(137,117,255,0.36)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
          >
            <span>
              {currentLocale === 'id' ? 'Mulai Proyek' : 'Start a Project'}
            </span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </GlassPanel>

        {/* 2. Brand, Nav & Socials */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 pb-12 border-b border-[rgba(235,239,255,0.08)]">
          {/* Brand block */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(235,239,255,0.2)] bg-gradient-to-br from-[#8975FF]/30 via-[#668BFF]/20 to-transparent">
                <img
                  src="/assets/brand/fillscode-symbol-white.svg"
                  alt="Fills Code"
                  className="h-6 w-6 object-contain"
                />
              </span>
              <span className="text-lg font-semibold tracking-tight text-[#F4F5FA]">
                fills code
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#A1A8B8]">
              {currentLocale === 'id'
                ? 'Merancang dan membangun pengalaman web modern dengan kode yang bersih, desain terarah, dan interaksi bermakna.'
                : 'Crafting modern web experiences with clean code, thoughtful design, and creative ideas.'}
            </p>
          </div>

          {/* Navigation links */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9CA3AF] mb-4">
              {currentLocale === 'id' ? 'Navigasi' : 'Navigation'}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="text-sm text-[#A1A8B8] transition-colors hover:text-[#F4F5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Active socials */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9CA3AF] mb-4">
              {currentLocale === 'id' ? 'Terhubung' : 'Connect'}
            </h3>
            {activeSocials.length > 0 ? (
              <ul className="flex flex-wrap gap-2.5">
                {activeSocials.map((social: any, idx: number) => {
                  const url = social.href || social.url;
                  const label = social.label || social.name || 'Social';
                  return (
                    <li key={`${label}-${idx}`}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(235,239,255,0.12)] bg-[rgba(20,22,31,0.55)] px-3.5 py-1.5 text-xs font-medium text-[#A1A8B8] transition-all hover:border-[rgba(137,117,255,0.4)] hover:text-[#F4F5FA]"
                      >
                        <span>{label}</span>
                        <ArrowUpRight className="h-3 w-3 opacity-60" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-[#9CA3AF]">
                {currentLocale === 'id'
                  ? 'Tersedia untuk kolaborasi dan proyek baru.'
                  : 'Open for collaborations and new digital projects.'}
              </p>
            )}
          </div>
        </div>

        {/* 3. Legal / Meta Row */}
        <div className="pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-[#9CA3AF]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {currentYear} Fills Code. All rights reserved.</span>
            <span className="hidden sm:inline text-[rgba(235,239,255,0.2)]">•</span>
            <span>Designed &amp; built by Fills Code</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label={currentLocale === 'id' ? 'Kembali ke atas' : 'Back to top'}
            className="group inline-flex self-start sm:self-auto items-center gap-2 rounded-full border border-[rgba(235,239,255,0.12)] bg-[rgba(20,22,31,0.5)] px-4 py-2 text-xs font-medium text-[#A5A9B7] transition-all hover:border-[rgba(137,117,255,0.4)] hover:text-[#F4F5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
          >
            <span>{currentLocale === 'id' ? 'Ke Atas' : 'Back to top'}</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      {/* Subtle large watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none text-center font-bold tracking-[-0.05em] text-[clamp(4rem,14vw,11rem)] leading-[0.8] text-[#F4F5FA] opacity-[0.025] -mb-4"
      >
        fills code
      </div>
    </footer>
  );
};

export default SiteFooter;
