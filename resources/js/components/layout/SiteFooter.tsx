import { useMemo } from 'react';
import type { FC } from 'react';
import { usePortfolioStore } from '../../data/store';
import { useMotionMode } from '../../motion/motionMode';

const CURRENT_YEAR = new Date().getFullYear();

export const SiteFooter: FC = () => {
    const { locale, data } = usePortfolioStore();
    const { motionOff, toggleMotionOff } = useMotionMode();

    const currentLocale: 'en' | 'id' = locale === 'id' ? 'id' : 'en';

    const activeSocials = useMemo(() => {
        const list = (data?.settings?.socials ?? []).filter((s) => {
            const href = (s.href || '').toLowerCase();
            return Boolean(href) && !href.startsWith('tel:') && !href.includes('wa.me') && !href.includes('whatsapp');
        });
        return list;
    }, [data?.settings?.socials]);

    return (
        <footer className="relative z-10 bg-[var(--bg)] text-[var(--fg)]">
            <div className="weave-grid">
                <div className="col-start-2 col-span-full stitch-divider [html[data-scene='contact']_&]:stitch-divider-ink py-10">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        {/* Copyright */}
                        <p className="font-body text-sm text-[var(--fg-muted)]">
                            © {CURRENT_YEAR} Fills Code.{' '}
                            {currentLocale === 'id' ? 'Hak cipta dilindungi.' : 'All rights reserved.'}
                        </p>

                        {/* Official social links */}
                        {activeSocials.length > 0 && (
                            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
                                {activeSocials.map((social, idx) => {
                                    const url = social.href;
                                    const label = social.label;
                                    const isExternal = url.startsWith('http');
                                    return (
                                        <li key={`${label}-${idx}`}>
                                            <a
                                                href={url}
                                                target={isExternal ? '_blank' : undefined}
                                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                                className="thread-link font-body text-sm text-[var(--fg)]"
                                            >
                                                {label}
                                            </a>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        {/* Reduce motion toggle */}
                        <button
                            type="button"
                            onClick={toggleMotionOff}
                            aria-pressed={motionOff}
                            className="inline-flex min-h-[44px] items-center gap-2.5 self-start rounded-[4px] border border-[var(--fg-muted)]/40 px-3.5 py-2 font-body text-sm font-medium text-[var(--fg)] transition-colors duration-200 hover:border-[var(--fg)] md:self-auto cursor-pointer"
                        >
                            <span
                                aria-hidden="true"
                                className={`inline-block h-2.5 w-2.5 rounded-full border-2 border-[var(--thread)] transition-colors duration-200 ${
                                    motionOff ? 'bg-[var(--thread)]' : 'bg-transparent'
                                }`}
                            />
                            <span>{currentLocale === 'id' ? 'Kurangi animasi' : 'Reduce motion'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default SiteFooter;
