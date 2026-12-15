import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import type Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLenis } from '../../motion/SmoothScroll';

/**
 * Hairline scroll-progress indicator pinned to the top edge.
 *
 * - 2px tall, accent #8975FF, driven by transform: scaleX() (0 -> 1)
 * - Sits above page content (z-10) but below the navbar (z-50)
 * - pointer-events-none + aria-hidden (purely decorative)
 * - Under prefers-reduced-motion it stays visible but is not animated
 */
export const ScrollProgress: FC = () => {
    const barRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bar = barRef.current;
        if (!bar || typeof window === 'undefined') return;

        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

        const setProgress = (progress: number) => {
            const clamped = Math.max(0, Math.min(1, progress));
            bar.style.transform = `scaleX(${clamped})`;
        };

        const computeFromWindow = () => {
            const doc = document.documentElement;
            const scrollable = doc.scrollHeight - doc.clientHeight;
            setProgress(scrollable > 0 ? doc.scrollTop / scrollable : 0);
        };

        // Reduced motion: keep the bar present but static (no scroll binding).
        if (mediaQuery.matches) {
            setProgress(0);
            return;
        }

        const lenis = getLenis();

        if (lenis) {
            const onScroll = (instance: Lenis) => {
                setProgress(instance.progress);
            };
            lenis.on('scroll', onScroll);
            // Seed initial value in case we mount mid-scroll.
            computeFromWindow();

            return () => {
                lenis.off('scroll', onScroll);
            };
        }

        // Fallback when Lenis is disabled (touch / reduced-motion paths).
        const trigger = ScrollTrigger.create({
            start: 0,
            end: 'max',
            onUpdate: (self) => setProgress(self.progress),
        });
        computeFromWindow();

        return () => {
            trigger.kill();
        };
    }, []);

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] overflow-hidden">
            <div
                ref={barRef}
                className="h-full w-full origin-left bg-[#8975FF] shadow-[0_0_12px_rgba(137,117,255,0.55)]"
                style={{ transform: 'scaleX(0)', willChange: 'transform' }}
            />
        </div>
    );
};

export default ScrollProgress;
