import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface UsePinnedSectionOptions {
  /** Extra scroll distance while pinned on desktop (>=1024px). Default '+=55%' */
  end?: string;
  /** Optional dependency key (e.g. item count) so ScrollTrigger refreshes cleanly */
  deps?: unknown[];
}

export function usePinnedSection(
  sectionRef: RefObject<HTMLElement | null>,
  options: UsePinnedSectionOptions = {}
): void {
  const { end = '+=55%', deps = [] } = options;

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const headers = section.querySelectorAll<HTMLElement>('.pin-header');
        const cards = section.querySelectorAll<HTMLElement>('.pin-card');
        const accents = section.querySelectorAll<HTMLElement>('.pin-accent');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end,
            pin: true,
            pinSpacing: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (headers.length > 0) {
          tl.fromTo(
            headers,
            { y: 14 },
            { y: 0, duration: 0.35, ease: 'power2.out' },
            0
          );
        }

        if (cards.length > 0) {
          tl.fromTo(
            cards,
            { y: 26, scale: 0.985 },
            {
              y: 0,
              scale: 1,
              stagger: 0.08,
              duration: 0.55,
              ease: 'power2.out',
            },
            0.08
          );
        }

        if (accents.length > 0) {
          tl.fromTo(
            accents,
            { scale: 0.96 },
            { scale: 1.02, duration: 0.8, ease: 'none' },
            0
          );
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: deps }
  );
}
