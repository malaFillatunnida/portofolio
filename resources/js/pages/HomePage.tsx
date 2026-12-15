import { useEffect } from 'react';
import type { FC } from 'react';
import { useLocation } from 'react-router-dom';
import { ThreadTrack } from '../components/ui/ThreadTrack';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { HeroSection } from '../components/sections/HeroSection';
import { AboutSection } from '../components/sections/AboutSection';
import { PortfolioSection } from '../components/sections/PortfolioSection';
import { TeamSection } from '../components/sections/TeamSection';
import { ArticlesSection } from '../components/sections/ArticlesSection';
import { ContactSection } from '../components/sections/ContactSection';
import { usePortfolioStore } from '../data/store';
import { pickLocale } from '../lib/localize';
import { setDocumentMeta } from '../lib/seo';
import { scrollToTarget } from '../motion/SmoothScroll';

interface HomePageProps {
    forcedLocale?: 'en' | 'id';
}

export const HomePage: FC<HomePageProps> = ({ forcedLocale }) => {
    const { locale, setLocale, data } = usePortfolioStore();
    const location = useLocation();

    useEffect(() => {
        if (forcedLocale && forcedLocale !== locale) {
            setLocale(forcedLocale);
        }
    }, [forcedLocale, locale, setLocale]);

    useEffect(() => {
        const title = pickLocale(data.settings.seoTitle, locale) || 'Fills Code — Build. Design. Innovate.';
        const description =
            pickLocale(data.settings.seoDescription, locale) ||
            (locale === 'id'
                ? 'Studio pengembangan web kreatif & desain produk oleh Fills & Saxs.'
                : 'Creative web development & product design studio by Fills & Saxs.');
        setDocumentMeta({ title, description });
    }, [data.settings.seoTitle, data.settings.seoDescription, locale]);

    useEffect(() => {
        if (location.hash) {
            const targetId = location.hash.replace('#', '');
            const timer = window.setTimeout(() => {
                const el = document.getElementById(targetId);
                if (el) {
                    scrollToTarget(el);
                }
            }, 100);
            return () => window.clearTimeout(timer);
        }
    }, [location.hash]);

    return (
        <div className="relative min-h-screen overflow-x-clip bg-[#121A4F] text-[#F1ECDD]">
            <ThreadTrack />
            <SiteNavbar />
            <main id="main-content" className="relative z-10">
                <HeroSection />
                <AboutSection />
                <PortfolioSection />
                <TeamSection />
                <ArticlesSection />
                <ContactSection />
            </main>
            <SiteFooter />
        </div>
    );
};
