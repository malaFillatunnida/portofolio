import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionMode } from './motionMode';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;

export function getLenis(): Lenis | null {
    return activeLenis;
}

export function stopLenis(): void {
    activeLenis?.stop();
}

export function startLenis(): void {
    activeLenis?.start();
    ScrollTrigger.refresh();
}

export function scrollToTarget(target: string | HTMLElement | number): void {
    if (activeLenis) {
        activeLenis.scrollTo(target, { duration: 1.0 });
        return;
    }
    if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
        return;
    }
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: 'auto' });
    }
}

interface SmoothScrollProps {
    children: ReactNode;
    enabled?: boolean;
}

export function SmoothScroll({ children, enabled = true }: SmoothScrollProps) {
    const { mode } = useMotionMode();

    useEffect(() => {
        // Lenis is strictly active ONLY in 'full' mode (desktop >=1024px, fine pointer, motion enabled)
        if (!enabled || mode !== 'full' || typeof window === 'undefined') {
            return;
        }

        const lenis = new Lenis({
            duration: 1.1,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            anchors: true,
        });

        activeLenis = lenis;
        lenis.on('scroll', ScrollTrigger.update);

        const tick = (time: number) => {
            lenis.raf(time * 1000);
        };

        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(tick);
            if (activeLenis === lenis) {
                activeLenis = null;
            }
            lenis.destroy();
        };
    }, [enabled, mode]);

    return <>{children}</>;
}
