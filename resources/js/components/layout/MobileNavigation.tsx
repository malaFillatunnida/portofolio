import { useEffect } from 'react';
import type { FC } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Globe, X } from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: NavItem[];
  activeId: string;
  onNavigate: (item: NavItem) => void;
  onContactClick: () => void;
  locale: 'en' | 'id';
  onToggleLocale: (next: 'en' | 'id') => void;
  socials?: Array<{ label?: string; name?: string; href?: string; url?: string }>;
}

export const MobileNavigation: FC<MobileNavigationProps> = ({
  isOpen,
  onClose,
  navItems,
  activeId,
  onNavigate,
  onContactClick,
  locale,
  onToggleLocale,
  socials = [],
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={locale === 'id' ? 'Menu navigasi' : 'Navigation menu'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[60] flex flex-col bg-[#08090D]/90 backdrop-blur-[28px] lg:hidden"
        >
          {/* Ambient glow inside drawer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#8975FF]/20 blur-[100px]"
          />

          {/* Top bar */}
          <div className="flex items-center justify-between px-5 pt-6 pb-4 border-b border-[rgba(235,239,255,0.10)]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(235,239,255,0.2)] bg-[rgba(137,117,255,0.16)]">
                <img
                  src="/assets/brand/fillscode-symbol-white.svg"
                  alt="Fills Code"
                  className="h-6 w-6 object-contain"
                />
              </span>
              <span className="text-base font-semibold tracking-tight text-[#F4F5FA]">
                fills code
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={locale === 'id' ? 'Tutup menu' : 'Close menu'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.72)] text-[#F4F5FA] transition-all duration-200 hover:border-[rgba(137,117,255,0.5)] active:scale-95 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Main links */}
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-1 flex-col justify-between px-6 py-8 overflow-y-auto"
          >
            <ul className="flex flex-col gap-2">
              {navItems.map((item, idx) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(item);
                        onClose();
                      }}
                      className={`group flex w-full items-center justify-between rounded-2xl px-4 py-4 text-left text-2xl font-semibold tracking-tight transition-all ${
                        isActive
                          ? 'bg-[rgba(137,117,255,0.16)] text-[#F4F5FA] border border-[rgba(137,117,255,0.35)]'
                          : 'text-[#A5A9B7] hover:bg-[rgba(255,255,255,0.04)] hover:text-[#F4F5FA]'
                      }`}
                    >
                      <span className="flex items-center gap-3.5">
                        <span className="font-mono text-xs text-[#737989]">
                          0{idx + 1}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      <ArrowUpRight className="h-5 w-5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-col gap-5 border-t border-[rgba(235,239,255,0.10)] pt-6">
              {/* Language switcher */}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#737989]">
                  <Globe className="h-3.5 w-3.5" />
                  {locale === 'id' ? 'Bahasa' : 'Language'}
                </span>
                <div className="inline-flex rounded-full border border-[rgba(235,239,255,0.14)] bg-[rgba(20,22,31,0.7)] p-1">
                  {(['en', 'id'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => onToggleLocale(lang)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                        locale === lang
                          ? 'bg-[#F4F5FA] text-[#08090D]'
                          : 'text-[#A5A9B7] hover:text-[#F4F5FA]'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary CTA */}
              <button
                type="button"
                onClick={() => {
                  onContactClick();
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F4F5FA] px-6 py-4 text-sm font-semibold text-[#08090D] shadow-[0_0_30px_rgba(137,117,255,0.22)] transition-transform active:scale-[0.98]"
              >
                <span>{locale === 'id' ? 'Hubungi Saya' : 'Contact Me'}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              {/* Active socials */}
              {socials.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                  {socials.map((s, index) => {
                    const url = s.href || s.url || '#';
                    const name = s.label || s.name || 'Social';
                    return (
                      <a
                        key={`${name}-${index}`}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-[#A5A9B7] transition-colors hover:text-[#F4F5FA]"
                      >
                        {name}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MobileNavigation;
