import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Menu } from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { MobileNavigation } from './MobileNavigation';
import type { NavItem } from './MobileNavigation';

export const SiteNavbar: FC = () => {
  const { locale, setLocale, data } = usePortfolioStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollActiveSection, setScrollActiveSection] = useState<string>('home');

  const isHomeRoute =
    location.pathname === '/' || location.pathname === '/en' || location.pathname === '/id';

  const activeSection = useMemo(() => {
    if (!isHomeRoute) {
      if (location.pathname.includes('/projects')) return 'work';
      if (location.pathname.includes('/articles')) return 'articles';
      if (location.pathname.includes('/certificates')) return 'about';
    }
    return scrollActiveSection;
  }, [isHomeRoute, location.pathname, scrollActiveSection]);

  const hasPublishedArticles = useMemo(() => {
    const list = data?.articles ?? [];
    return list.some((item) => item.status === 'published');
  }, [data?.articles]);

  const activeSocials = useMemo(() => {
    const list = data?.settings?.socials ?? [];
    return list.filter((s) => Boolean(s.href));
  }, [data?.settings?.socials]);

  const navItems: NavItem[] = useMemo(() => {
    const items: NavItem[] = [
      { id: 'home', label: locale === 'id' ? 'Beranda' : 'Home', href: '#home' },
      { id: 'work', label: locale === 'id' ? 'Karya' : 'Work', href: '#work' },
    ];
    if (hasPublishedArticles) {
      items.push({
        id: 'articles',
        label: locale === 'id' ? 'Artikel' : 'Article',
        href: '#articles',
      });
    }
    items.push({
      id: 'about',
      label: locale === 'id' ? 'Tentang' : 'About',
      href: '#about',
    });
    return items;
  }, [hasPublishedArticles, locale]);

  // Track scroll state for compact navbar
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track active section on home route
  useEffect(() => {
    if (!isHomeRoute) {
      return;
    }

    const sectionIds = ['home', 'about', 'work', 'articles', 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setScrollActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-30% 0px -50% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHomeRoute, hasPublishedArticles]);

  const scrollToTarget = useCallback(
    (targetId: string) => {
      if (!isHomeRoute) {
        navigate(`/#${targetId}`);
        setTimeout(() => {
          const el = document.getElementById(targetId);
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
        return;
      }

      if (targetId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setScrollActiveSection('home');
        return;
      }

      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setScrollActiveSection(targetId);
      }
    },
    [isHomeRoute, navigate]
  );

  const handleNavClick = useCallback(
    (item: NavItem) => {
      scrollToTarget(item.id);
    },
    [scrollToTarget]
  );

  const handleContactClick = useCallback(() => {
    scrollToTarget('contact');
  }, [scrollToTarget]);

  const currentLocale: 'en' | 'id' = locale === 'id' ? 'id' : 'en';

  return (
    <>
      <header
        className={`fixed left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ${
          isScrolled ? 'top-3.5 md:top-4' : 'top-5 md:top-7'
        } w-[min(100%-24px,1320px)]`}
      >
        <nav
          aria-label="Primary navigation"
          className={`flex items-center justify-between rounded-full border transition-all duration-300 ${
            isScrolled
              ? 'h-[60px] md:h-[66px] px-3.5 md:px-5 bg-[rgba(14,16,24,0.82)] border-[rgba(235,239,255,0.16)] shadow-[0_18px_50px_rgba(0,0,0,0.48)]'
              : 'h-[66px] md:h-[76px] px-4 md:px-6 bg-[rgba(20,22,31,0.64)] border-[rgba(235,239,255,0.14)] shadow-[0_20px_70px_rgba(0,0,0,0.38)]'
          } backdrop-blur-[22px]`}
        >
          {/* Left: Brand symbol + fills code wordmark */}
          <button
            type="button"
            onClick={() => scrollToTarget('home')}
            className="group flex items-center gap-2.5 rounded-full py-1 pr-2 text-left transition-transform duration-200 active:scale-95 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(235,239,255,0.20)] bg-gradient-to-br from-[#8975FF]/30 via-[#668BFF]/20 to-transparent shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-transform duration-200 group-hover:scale-105">
              <img
                src="/assets/brand/fillscode-symbol-white.svg"
                alt="Fills Code"
                className="h-6 w-6 object-contain"
              />
            </span>
            <span className="text-[15px] md:text-base font-semibold tracking-[-0.02em] text-[#F4F5FA]">
              fills code
            </span>
          </button>

          {/* Center: Desktop nav links with Motion layoutId active capsule */}
          <div className="hidden lg:flex items-center gap-1 rounded-full border border-[rgba(235,239,255,0.08)] bg-[rgba(10,12,18,0.45)] p-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF] ${
                    isActive
                      ? 'text-[#F4F5FA]'
                      : 'text-[#A5A9B7] hover:text-[#F4F5FA]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-capsule"
                      transition={{
                        type: 'spring',
                        stiffness: 360,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(137,117,255,0.22)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right: EN/ID toggle + Contact Me CTA + Mobile Menu trigger */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Language toggle */}
            <div
              role="group"
              aria-label="Language selector"
              className="hidden sm:inline-flex items-center rounded-full border border-[rgba(235,239,255,0.12)] bg-[rgba(12,14,21,0.55)] p-0.5"
            >
              {(['en', 'id'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                    currentLocale === lang
                      ? 'bg-[rgba(235,239,255,0.16)] text-[#F4F5FA]'
                      : 'text-[#9CA3AF] hover:text-[#F4F5FA]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Contact Me white pill CTA */}
            <button
              type="button"
              onClick={handleContactClick}
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#F4F5FA] px-4 md:px-5 py-2 text-xs md:text-sm font-semibold text-[#08090D] shadow-[0_0_24px_rgba(137,117,255,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
            >
              {currentLocale === 'id' ? 'Hubungi Saya' : 'Contact Me'}
            </button>

            {/* Mobile compact menu button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={
                currentLocale === 'id' ? 'Buka menu navigasi' : 'Open navigation menu'
              }
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className="flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.7)] text-[#F4F5FA] transition-all duration-200 hover:border-[rgba(137,117,255,0.45)] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8975FF]"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          </div>
        </nav>
      </header>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={navItems}
        activeId={activeSection}
        onNavigate={handleNavClick}
        onContactClick={handleContactClick}
        locale={currentLocale}
        onToggleLocale={(next) => setLocale(next)}
        socials={activeSocials}
      />
    </>
  );
};

export default SiteNavbar;
