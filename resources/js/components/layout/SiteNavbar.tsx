import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { scrollToTarget } from '../../motion/SmoothScroll';
import { MobileNavigation } from './MobileNavigation';
import type { NavItem } from './MobileNavigation';

const SCENE_ALIASES: Record<string, string[]> = {
    about: ['tentang', 'about'],
    work: ['karya', 'work'],
    skills: ['keahlian', 'skills'],
    contact: ['kontak', 'contact'],
};

function resolveSceneElement(id: string): HTMLElement | null {
    const aliases = SCENE_ALIASES[id] ?? [id];
    for (const alias of aliases) {
        const el = document.getElementById(alias);
        if (el) return el;
    }
    return null;
}

function normalizeSectionId(domId: string): string {
    for (const [key, aliases] of Object.entries(SCENE_ALIASES)) {
        if (aliases.includes(domId)) return key;
    }
    return domId;
}

export const SiteNavbar: FC = () => {
    const { locale, setLocale, data } = usePortfolioStore();
    const location = useLocation();
    const navigate = useNavigate();

    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrollActiveSection, setScrollActiveSection] = useState<string>('');

    const currentLocale: 'en' | 'id' = locale === 'id' ? 'id' : 'en';

    const isHomeRoute = location.pathname === '/' || location.pathname === '/en' || location.pathname === '/id';

    const activeSection = useMemo(() => {
        if (!isHomeRoute) {
            if (location.pathname.includes('/projects')) return 'work';
            if (location.pathname.includes('/certificates')) return 'about';
        }
        return scrollActiveSection;
    }, [isHomeRoute, location.pathname, scrollActiveSection]);

    const activeSocials = useMemo(() => {
        const list = data?.settings?.socials ?? [];
        return list.filter((s) => {
            const href = (s.href || '').toLowerCase();
            return Boolean(href) && !href.startsWith('tel:') && !href.includes('wa.me') && !href.includes('whatsapp');
        });
    }, [data?.settings?.socials]);

    const navItems: NavItem[] = useMemo(
        () => [
            { id: 'about', label: currentLocale === 'id' ? 'Tentang' : 'About', href: '#tentang' },
            { id: 'work', label: currentLocale === 'id' ? 'Karya' : 'Work', href: '#karya' },
            { id: 'skills', label: currentLocale === 'id' ? 'Keahlian' : 'Skills', href: '#keahlian' },
            { id: 'contact', label: currentLocale === 'id' ? 'Kontak' : 'Contact', href: '#kontak' },
        ],
        [currentLocale],
    );

    useEffect(() => {
        const onScroll = () => {
            setIsScrolled(window.scrollY > 24);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!isHomeRoute) return;

        const allIds = ['tentang', 'about', 'karya', 'work', 'keahlian', 'skills', 'kontak', 'contact'];
        const elements = allIds.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length > 0) {
                    setScrollActiveSection(normalizeSectionId(visible[0].target.id));
                }
            },
            {
                rootMargin: '-25% 0px -55% 0px',
                threshold: [0.1, 0.25, 0.5],
            },
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [isHomeRoute]);

    const navigateToSection = useCallback(
        (targetId: string) => {
            if (targetId === 'home') {
                if (!isHomeRoute) {
                    navigate('/');
                    window.setTimeout(() => scrollToTarget(0), 120);
                } else {
                    scrollToTarget(0);
                    setScrollActiveSection('');
                }
                return;
            }

            if (!isHomeRoute) {
                navigate(`/#${targetId}`);
                window.setTimeout(() => {
                    const el = resolveSceneElement(targetId);
                    if (el) scrollToTarget(el);
                }, 120);
                return;
            }

            const el = resolveSceneElement(targetId);
            if (el) {
                scrollToTarget(el);
                setScrollActiveSection(targetId);
            }
        },
        [isHomeRoute, navigate],
    );

    const handleNavClick = useCallback(
        (item: NavItem) => {
            navigateToSection(item.id);
        },
        [navigateToSection],
    );

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
                    isScrolled
                        ? 'bg-[var(--bg)] stitch-divider [html[data-scene="contact"]_&]:stitch-divider-ink'
                        : 'bg-transparent'
                }`}
            >
                <div className="weave-grid">
                    <nav
                        aria-label={currentLocale === 'id' ? 'Navigasi utama' : 'Primary navigation'}
                        className="col-start-2 col-span-full flex min-h-[72px] items-center justify-between gap-4 py-3"
                    >
                        {/* Left: Wordmark (fills code + symbol) */}
                        <button
                            type="button"
                            onClick={() => navigateToSection('home')}
                            className="inline-flex min-h-[44px] items-center gap-2.5 text-left text-[var(--fg)] transition-opacity duration-200 hover:opacity-85 cursor-pointer"
                        >
                            <img
                                src="/assets/brand/fillscode-symbol-white.svg"
                                alt="Fills Code"
                                width={24}
                                height={24}
                                className="h-6 w-6 shrink-0 object-contain transition-[filter] duration-300 [html[data-scene='contact']_&]:brightness-0"
                            />
                            <span className="font-display text-lg font-bold tracking-[-0.01em] text-[var(--fg)]">
                                fills code
                            </span>
                        </button>

                        {/* Right: Desktop links + EN/ID toggle + Mobile menu trigger */}
                        <div className="flex items-center gap-5 lg:gap-7">
                            <ul className="hidden lg:flex items-center gap-6">
                                {navItems.map((item) => {
                                    const isActive = activeSection === item.id;
                                    return (
                                        <li key={item.id}>
                                            <a
                                                href={item.href}
                                                aria-current={isActive ? 'location' : undefined}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    handleNavClick(item);
                                                }}
                                                className={`thread-link font-body text-[0.9375rem] font-medium text-[var(--fg)] ${
                                                    isActive ? 'after:!scale-x-100' : ''
                                                }`}
                                            >
                                                {item.label}
                                            </a>
                                        </li>
                                    );
                                })}
                            </ul>

                            {/* EN/ID toggle */}
                            <div
                                role="group"
                                aria-label={currentLocale === 'id' ? 'Pilihan bahasa' : 'Language selector'}
                                className="inline-flex items-center gap-1 border border-[var(--fg-muted)]/40 rounded-[4px] p-0.5"
                            >
                                {(['en', 'id'] as const).map((lang) => {
                                    const selected = currentLocale === lang;
                                    return (
                                        <button
                                            key={lang}
                                            type="button"
                                            onClick={() => setLocale(lang)}
                                            aria-pressed={selected}
                                            className={`min-h-[36px] min-w-[36px] rounded-[2px] px-2 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                                                selected
                                                    ? 'bg-[var(--fg)] text-[var(--bg)]'
                                                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                                            }`}
                                        >
                                            {lang.toUpperCase()}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Mobile Menu Trigger (>= 44px touch target) */}
                            <button
                                type="button"
                                onClick={() => setMobileOpen(true)}
                                aria-label={currentLocale === 'id' ? 'Buka menu navigasi' : 'Open navigation menu'}
                                aria-expanded={mobileOpen}
                                aria-controls="mobile-navigation-drawer"
                                className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--fg-muted)]/40 text-[var(--fg)] transition-colors duration-200 hover:border-[var(--fg)] cursor-pointer"
                            >
                                <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
                            </button>
                        </div>
                    </nav>
                </div>
            </header>

            <MobileNavigation
                isOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
                navItems={navItems}
                activeId={activeSection}
                onNavigate={handleNavClick}
                locale={currentLocale}
                onToggleLocale={(next) => setLocale(next)}
                socials={activeSocials}
            />
        </>
    );
};

export default SiteNavbar;
