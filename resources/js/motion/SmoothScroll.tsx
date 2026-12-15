import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;

export function getLenis(): Lenis | null {
  return activeLenis;
}

export function stopLenis(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.entranceLock = 'true';
    document.documentElement.style.overflow = 'hidden';
  }
  activeLenis?.stop();
}

export function startLenis(): void {
  if (typeof document !== 'undefined') {
    delete document.documentElement.dataset.entranceLock;
    document.documentElement.style.overflow = '';
  }
  activeLenis?.start();
  ScrollTrigger.refresh();
}

/**
 * Smooth-scroll to a target through Lenis when available, otherwise fall
 * back to the native scroll API. Signature is intentionally stable
 * (string selector | HTMLElement | numeric offset) for existing callers.
 */
export function scrollToTarget(target: string | HTMLElement | number): void {
  if (activeLenis) {
    activeLenis.scrollTo(target, { duration: 1.05 });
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
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      syncTouch: true,
      touchMultiplier: 1.2,
      anchors: true,
      // We drive RAF from gsap.ticker below — never let Lenis spin its own
      // RAF, otherwise two loops fight over the same scroll frame.
      autoRaf: false,
    });

    activeLenis = lenis;

    if (document.documentElement.dataset.entranceLock === 'true') {
      lenis.stop();
    }

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        gsap.ticker.remove(tick);
        lenis.destroy();
      }
    };

    mediaQuery.addEventListener('change', handleReducedMotionChange);

    return () => {
      mediaQuery.removeEventListener('change', handleReducedMotionChange);
      gsap.ticker.remove(tick);
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenis.destroy();
    };
  }, [enabled]);

  return <>{children}</>;
}
