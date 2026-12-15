import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Motion variant for a pinned section. Defaults to 'rise' so existing
 * sections keep their established Motion In behaviour.
 *  - rise    : neutral vertical rise (legacy default)
 *  - drift   : cards enter from the right with a slight rotation + depth parallax
 *  - focus   : cards scale up into focus (0.9 -> 1), no blur
 *  - cascade : wider stagger with a springy back.out ease
 */
export type PinVariant = 'rise' | 'drift' | 'focus' | 'cascade';

interface VariantMotion {
  headerFrom: gsap.TweenVars;
  headerTo: gsap.TweenVars;
  cardFrom: gsap.TweenVars;
  cardTo: gsap.TweenVars;
  cardOffset: number;
}

const VARIANT_MOTION: Record<PinVariant, VariantMotion> = {
  rise: {
    headerFrom: { opacity: 0.15, y: 28, scale: 0.96 },
    headerTo: { opacity: 1, y: 0, scale: 1, stagger: 0.06, duration: 0.35, ease: 'power2.out' },
    cardFrom: { opacity: 0.15, y: 28, scale: 0.96 },
    cardTo: { opacity: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.45, ease: 'power2.out' },
    cardOffset: 0.08,
  },
  drift: {
    headerFrom: { opacity: 0.15, y: 28, scale: 0.96 },
    headerTo: { opacity: 1, y: 0, scale: 1, stagger: 0.07, duration: 0.4, ease: 'power2.out' },
    // Cards drift in from the right with a gentle tilt, then settle into depth.
    cardFrom: { opacity: 0.15, x: 40, y: 60, rotation: 1.5, scale: 0.96 },
    cardTo: {
      opacity: 1,
      x: 0,
      y: -30,
      rotation: 0,
      scale: 1,
      stagger: 0.1,
      duration: 0.6,
      ease: 'power2.out',
    },
    cardOffset: 0.06,
  },
  focus: {
    headerFrom: { opacity: 0.2, y: 22, scale: 0.97 },
    headerTo: { opacity: 1, y: 0, scale: 1, stagger: 0.06, duration: 0.4, ease: 'power2.out' },
    // Pure scale-into-focus (no filter / blur per the dark editorial system).
    cardFrom: { opacity: 0.2, y: 24, scale: 0.9 },
    cardTo: { opacity: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.5, ease: 'power2.out' },
    cardOffset: 0.08,
  },
  cascade: {
    headerFrom: { opacity: 0.12, y: 32, scale: 0.95 },
    headerTo: { opacity: 1, y: 0, scale: 1, stagger: 0.1, duration: 0.5, ease: 'back.out(1.4)' },
    cardFrom: { opacity: 0.12, y: 36, scale: 0.95 },
    cardTo: { opacity: 1, y: 0, scale: 1, stagger: 0.14, duration: 0.55, ease: 'back.out(1.4)' },
    cardOffset: 0.1,
  },
};

interface UsePinnedSectionOptions {
  /** Extra scroll distance while pinned on desktop (>=1024px). Default '+=55%' */
  end?: string;
  /** Optional dependency key (e.g. item count) so ScrollTrigger refreshes cleanly */
  deps?: unknown[];
  /** Motion choreography for this section. Default 'rise' */
  variant?: PinVariant;
}

export function usePinnedSection(
  sectionRef: RefObject<HTMLElement | null>,
  options: UsePinnedSectionOptions = {}
): void {
  const { end = '+=55%', deps = [], variant = 'rise' } = options;

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const motion = VARIANT_MOTION[variant] ?? VARIANT_MOTION.rise;
      const mm = gsap.matchMedia();

      const buildPinnedTimeline = (cfg: { pinEnd: string; scrub: number }) => {
        const headers = section.querySelectorAll<HTMLElement>('.pin-header');
        const cards = section.querySelectorAll<HTMLElement>('.pin-card');
        const accents = section.querySelectorAll<HTMLElement>('.pin-accent');
        const media = section.querySelectorAll<HTMLElement>('.pin-media');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: cfg.pinEnd,
            pin: true,
            pinSpacing: true,
            scrub: cfg.scrub,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Motion In — headers
        if (headers.length > 0) {
          tl.fromTo(headers, motion.headerFrom, motion.headerTo, 0);
        }

        // Motion In — cards (per-variant choreography)
        if (cards.length > 0) {
          tl.fromTo(cards, motion.cardFrom, motion.cardTo, motion.cardOffset);
        }

        // Accent pulse across the whole pin (0.94 -> 1.06)
        if (accents.length > 0) {
          tl.fromTo(accents, { scale: 0.94 }, { scale: 1.06, duration: 1, ease: 'none' }, 0);
        }

        // Optional depth parallax for pinned media (-8% -> 8%)
        if (media.length > 0) {
          tl.fromTo(media, { yPercent: -8 }, { yPercent: 8, duration: 1, ease: 'none' }, 0);
        }

        // Motion Out — livelier settle at the tail of the scrub
        const outTargets = [...Array.from(headers), ...Array.from(cards)];
        if (outTargets.length > 0) {
          tl.to(
            outTargets,
            {
              y: -18,
              opacity: 0.9,
              scale: 0.985,
              duration: 0.25,
              ease: 'power1.in',
            },
            0.8
          );
        }
      };

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        buildPinnedTimeline({ pinEnd: end, scrub: 0.65 });
      });

      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        buildPinnedTimeline({ pinEnd: '+=35%', scrub: 0.5 });
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        const targets = section.querySelectorAll<HTMLElement>('.pin-header, .pin-card');
        if (targets.length > 0) {
          gsap.set(targets, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 });
        }
        const extras = section.querySelectorAll<HTMLElement>('.pin-accent, .pin-media');
        if (extras.length > 0) {
          gsap.set(extras, { x: 0, y: 0, yPercent: 0, scale: 1, rotation: 0 });
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: deps }
  );
}
