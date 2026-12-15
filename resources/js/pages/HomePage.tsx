import { useCallback, useEffect, useState } from 'react';
import type { FC } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { BackgroundAtmosphere } from '../components/ui/BackgroundAtmosphere';
import { ScrollProgress } from '../components/ui/ScrollProgress';
import { EntranceExperience } from '../components/ui/EntranceExperience';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { HeroSection } from '../components/sections/HeroSection';
import { AboutSection } from '../components/sections/AboutSection';
import { PortfolioSection } from '../components/sections/PortfolioSection';
import { ArticlesSection } from '../components/sections/ArticlesSection';
import { TestimonialsSection } from '../components/sections/TestimonialsSection';
import { TeamSection } from '../components/sections/TeamSection';
import { ContactSection } from '../components/sections/ContactSection';
import { usePortfolioStore } from '../data/store';
import { pickLocale } from '../lib/localize';
import { setDocumentMeta } from '../lib/seo';

interface HomePageProps {
    forcedLocale?: 'en' | 'id';
}

export const HomePage: FC<HomePageProps> = ({ forcedLocale }) => {
    const { locale, setLocale, data } = usePortfolioStore();
    const location = useLocation();
    const [showEntrance, setShowEntrance] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        const isRoot =
            window.location.pathname === '/' ||
            window.location.pathname === '/en' ||
            window.location.pathname === '/id';
        const hasHash = Boolean(window.location.hash);
        const seen = window.sessionStorage.getItem('fc_entrance_seen') === '1';
        return isRoot && !hasHash && !seen;
    });

    const handleEntranceComplete = useCallback(() => {
        if (typeof window !== 'undefined') {
            window.sessionStorage.setItem('fc_entrance_seen', '1');
        }
        setShowEntrance(false);
    }, []);

    const handleReplayEntrance = useCallback(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
        setShowEntrance(true);
    }, []);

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
                    el.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
            return () => window.clearTimeout(timer);
        }
    }, [location.hash]);

    return (
        <div className="relative min-h-screen overflow-x-clip bg-[#08090D] text-[#F4F5FA]">
            {showEntrance && (
                <EntranceExperience locale={locale === 'id' ? 'id' : 'en'} onComplete={handleEntranceComplete} />
            )}
            <BackgroundAtmosphere />
            <ScrollProgress />
            <SiteNavbar />
            <main className="relative z-10">
                <HeroSection />
                <AboutSection />
                <PortfolioSection />
                <ArticlesSection />
                <TestimonialsSection />
                <TeamSection />
                <ContactSection />
            </main>
            <SiteFooter />
            {!showEntrance && (
                <button
                    type="button"
                    onClick={handleReplayEntrance}
                    aria-label={locale === 'id' ? 'Putar ulang intro' : 'Replay intro'}
                    className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[rgba(235,239,255,0.14)] bg-[rgba(14,16,24,0.78)] px-3 py-1.5 text-[11px] font-medium text-[#A1A8B8] backdrop-blur-md transition-all duration-200 hover:border-[rgba(137,117,255,0.45)] hover:text-[#F4F5FA] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation cursor-pointer"
                >
                    <Sparkles className="h-3 w-3 text-[#8ACBFF]" />
                    <span>{locale === 'id' ? 'Intro' : 'Replay Intro'}</span>
                </button>
            )}
        </div>
    );
};
