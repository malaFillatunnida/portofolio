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
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={locale === 'id' ? 'Menu navigasi' : 'Navigation menu'}
          className="fixed inset-0 z-[60] lg:hidden"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          {/* Right-side Sidebar Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-10 flex w-[82%] max-w-[320px] flex-col overflow-hidden border-l border-[rgba(235,239,255,0.12)] bg-[#0D101A]/95 backdrop-blur-2xl shadow-[-24px_0_60px_rgba(0,0,0,0.6)]"
          >
            {/* Ambient glow inside drawer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full bg-[#8975FF]/20 blur-[90px]"
            />

            {/* Top bar */}
            <div className="relative flex items-center justify-between border-b border-[rgba(235,239,255,0.10)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(235,239,255,0.2)] bg-[rgba(137,117,255,0.16)]">
                  <img
                    src="/assets/brand/fillscode-symbol-white.svg"
                    alt="Fills Code"
                    className="h-5 w-5 object-contain"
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
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.72)] text-[#F4F5FA] transition-all duration-200 hover:border-[rgba(137,117,255,0.5)] active:scale-95 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main links + footer */}
            <nav
              aria-label="Mobile navigation"
              className="relative flex flex-1 flex-col justify-between overflow-y-auto px-4 py-6"
            >
              <ul className="flex flex-col gap-1.5">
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
                        className={`group relative flex w-full items-center justify-between rounded-xl px-3.5 py-3.5 text-left text-lg font-semibold tracking-tight transition-all touch-manipulation ${
                          isActive
                            ? 'border border-[rgba(137,117,255,0.45)] bg-[rgba(137,117,255,0.18)] text-[#F4F5FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                            : 'border border-transparent text-[#A5A9B7] hover:bg-[rgba(255,255,255,0.04)] hover:text-[#F4F5FA]'
                        }`}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#8975FF]"
                          />
                        )}
                        <span className="flex items-center gap-3 pl-1">
                          <span
                            className={`font-mono text-xs ${
                              isActive ? 'text-[#A99BFF]' : 'text-[#737989]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <ArrowUpRight
                          className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isActive ? 'text-[#A99BFF] opacity-100' : 'opacity-45 group-hover:opacity-100'
                          }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 flex flex-col gap-4 border-t border-[rgba(235,239,255,0.10)] pt-5">
                {/* Language switcher */}
                <div className="flex items-center justify-between px-1">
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
                        className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider transition-colors touch-manipulation ${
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
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F4F5FA] px-5 py-3.5 text-sm font-semibold text-[#08090D] shadow-[0_0_30px_rgba(137,117,255,0.22)] transition-transform active:scale-[0.98] touch-manipulation"
                >
                  <span>{locale === 'id' ? 'Hubungi Saya' : 'Contact Me'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>

                {/* Active socials */}
                {socials.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1">
                    {socials.map((s, index) => {
                      const url = s.href || s.url || '#';
                      const name = s.label || s.name || 'Social';
                      return (
                        <a
                          key={`${name}-${index}`}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-1 text-xs font-medium text-[#A5A9B7] transition-colors hover:text-[#F4F5FA] touch-manipulation"
                        >
                          {name}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MobileNavigation;
