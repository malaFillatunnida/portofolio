import { useEffect } from 'react';
import type { FC } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useMotionMode } from '../../motion/motionMode';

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
    locale,
    onToggleLocale,
    socials = [],
}) => {
    const { mode } = useMotionMode();
    const isStill = mode === 'still';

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
                    className="fixed inset-0 z-50 lg:hidden"
                >
                    {/* Solid scrim without blur */}
                    <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: isStill ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                        onClick={onClose}
                        className="fixed inset-0 bg-[var(--color-tinta-900)]/80"
                    />

                    {/* Drawer panel */}
                    <motion.aside
                        initial={isStill ? { opacity: 1, x: 0 } : { opacity: 0, x: 32 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={isStill ? { opacity: 0 } : { opacity: 0, x: 32 }}
                        transition={{ duration: isStill ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-y-0 right-0 z-10 flex w-full max-w-[360px] flex-col bg-[var(--bg)] text-[var(--fg)] border-l border-[var(--fg-muted)]/35"
                    >
                        {/* Top bar */}
                        <div className="flex items-center justify-between px-6 py-4 stitch-divider border-t-0 border-b-2 border-dashed border-[var(--fg-muted)]/40">
                            <div className="flex items-center gap-2.5">
                                <img
                                    src="/assets/brand/fillscode-symbol-white.svg"
                                    alt="Fills Code"
                                    width={22}
                                    height={22}
                                    className="h-5.5 w-5.5 object-contain [html[data-scene='contact']_&]:brightness-0"
                                />
                                <span className="font-display text-base font-bold tracking-[-0.01em] text-[var(--fg)]">
                                    fills code
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                aria-label={locale === 'id' ? 'Tutup menu' : 'Close menu'}
                                className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--fg-muted)]/40 text-[var(--fg)] transition-colors duration-200 hover:border-[var(--fg)] cursor-pointer"
                            >
                                <X size={20} strokeWidth={1.75} aria-hidden="true" />
                            </button>
                        </div>

                        {/* Navigation items */}
                        <nav
                            aria-label={locale === 'id' ? 'Navigasi seluler' : 'Mobile navigation'}
                            className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-8"
                        >
                            <ul className="flex flex-col gap-3">
                                {navItems.map((item, idx) => {
                                    const isActive = activeId === item.id;
                                    return (
                                        <motion.li
                                            key={item.id}
                                            initial={isStill ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: isStill ? 0 : 0.35,
                                                delay: isStill ? 0 : idx * 0.06,
                                                ease: [0.16, 1, 0.3, 1],
                                            }}
                                        >
                                            <a
                                                href={item.href}
                                                aria-current={isActive ? 'location' : undefined}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    onNavigate(item);
                                                    onClose();
                                                }}
                                                className={`thread-link font-display text-2xl font-bold tracking-[-0.01em] text-[var(--fg)] ${
                                                    isActive ? 'after:!scale-x-100' : ''
                                                }`}
                                            >
                                                {item.label}
                                            </a>
                                        </motion.li>
                                    );
                                })}
                            </ul>

                            <div className="mt-8 flex flex-col gap-6 pt-6 stitch-divider [html[data-scene='contact']_&]:stitch-divider-ink">
                                {/* Language switcher */}
                                <div className="flex items-center justify-between">
                                    <span className="font-body text-sm text-[var(--fg-muted)]">
                                        {locale === 'id' ? 'Bahasa' : 'Language'}
                                    </span>
                                    <div
                                        role="group"
                                        aria-label={locale === 'id' ? 'Pilihan bahasa' : 'Language selector'}
                                        className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--fg-muted)]/40 p-0.5"
                                    >
                                        {(['en', 'id'] as const).map((lang) => {
                                            const selected = locale === lang;
                                            return (
                                                <button
                                                    key={lang}
                                                    type="button"
                                                    onClick={() => onToggleLocale(lang)}
                                                    aria-pressed={selected}
                                                    className={`min-h-[38px] min-w-[44px] rounded-[2px] px-3 text-xs font-semibold transition-colors cursor-pointer ${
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
                                </div>

                                {/* Official socials */}
                                {socials.length > 0 && (
                                    <ul className="flex flex-wrap gap-x-5 gap-y-2">
                                        {socials.map((s, index) => {
                                            const url = s.href || s.url || '#';
                                            const name = s.label || s.name || 'Social';
                                            return (
                                                <li key={`${name}-${index}`}>
                                                    <a
                                                        href={url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="thread-link font-body text-sm text-[var(--fg)]"
                                                    >
                                                        {name}
                                                    </a>
                                                </li>
                                            );
                                        })}
                                    </ul>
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
