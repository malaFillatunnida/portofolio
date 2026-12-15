import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionMode } from '../../motion/motionMode';

gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger);

interface SceneSpec {
    id: string;
    aliases: string[];
}

const TRACKED_SCENES: SceneSpec[] = [
    { id: 'tentang', aliases: ['tentang', 'about'] },
    { id: 'karya', aliases: ['karya', 'work'] },
    { id: 'keahlian', aliases: ['keahlian', 'skills'] },
    { id: 'kontak', aliases: ['kontak', 'contact'] },
];

interface KnotPosition {
    id: string;
    ratio: number;
    y: number;
}

function findSceneElement(aliases: string[]): HTMLElement | null {
    for (const id of aliases) {
        const el = document.getElementById(id);
        if (el) return el;
    }
    return null;
}

export const ThreadTrack: FC = () => {
    const { mode } = useMotionMode();
    const lineRef = useRef<SVGLineElement | null>(null);
    const [viewportHeight, setViewportHeight] = useState<number>(() =>
        typeof window !== 'undefined' ? window.innerHeight : 900,
    );
    const [knots, setKnots] = useState<KnotPosition[]>([]);
    const [scrollProgress, setScrollProgress] = useState<number>(0);

    const computeKnots = useCallback(() => {
        if (typeof window === 'undefined') return;
        const vh = window.innerHeight || 900;
        setViewportHeight(vh);

        const maxScroll = Math.max(1, ScrollTrigger.maxScroll(window) || document.documentElement.scrollHeight - vh);

        const nextKnots: KnotPosition[] = [];
        for (const scene of TRACKED_SCENES) {
            const el = findSceneElement(scene.aliases);
            if (!el) continue;
            const top = el.getBoundingClientRect().top + window.scrollY;
            const ratio = Math.min(0.98, Math.max(0.02, top / maxScroll));
            nextKnots.push({
                id: scene.id,
                ratio,
                y: Math.round(ratio * vh),
            });
        }
        setKnots(nextKnots);
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        computeKnots();

        if (mode === 'still') {
            if (lineRef.current) {
                gsap.set(lineRef.current, { drawSVG: '100%' });
            }
            setScrollProgress(1);

            const handleResize = () => computeKnots();
            window.addEventListener('resize', handleResize, { passive: true });
            return () => {
                window.removeEventListener('resize', handleResize);
            };
        }

        const ctx = gsap.context(() => {
            if (!lineRef.current) return;

            gsap.set(lineRef.current, { drawSVG: '0%' });

            gsap.to(lineRef.current, {
                drawSVG: '100%',
                ease: 'none',
                scrollTrigger: {
                    trigger: document.documentElement,
                    start: 'top top',
                    end: 'bottom bottom',
                    scrub: 0.4,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => {
                        setScrollProgress(self.progress);
                    },
                },
            });
        });

        const onRefresh = () => {
            computeKnots();
        };

        ScrollTrigger.addEventListener('refresh', onRefresh);
        window.addEventListener('resize', onRefresh, { passive: true });

        return () => {
            ScrollTrigger.removeEventListener('refresh', onRefresh);
            window.removeEventListener('resize', onRefresh);
            ctx.revert();
        };
    }, [computeKnots, mode]);

    const effectiveProgress = mode === 'still' ? 1 : scrollProgress;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 bottom-0 left-[var(--page-margin)] z-30 w-[20px] lg:w-[56px]"
        >
            <svg
                aria-hidden="true"
                className="h-full w-full overflow-visible"
                viewBox={`0 0 56 ${viewportHeight}`}
                preserveAspectRatio="none"
            >
                {/* Guide track (subtle) */}
                <line
                    x1="28"
                    y1="0"
                    x2="28"
                    y2={viewportHeight}
                    stroke="var(--fg-muted)"
                    strokeOpacity="0.18"
                    strokeWidth="1"
                />

                {/* Active Benang Merah */}
                <line
                    ref={lineRef}
                    x1="28"
                    y1="0"
                    x2="28"
                    y2={viewportHeight}
                    stroke="var(--thread)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />

                {/* Simpul (10px ring = r=5) at each scene start */}
                {knots.map((knot) => {
                    const isFilled = effectiveProgress >= knot.ratio;
                    return (
                        <circle
                            key={knot.id}
                            cx="28"
                            cy={knot.y}
                            r="5"
                            stroke="var(--thread)"
                            strokeWidth="2.5"
                            fill={isFilled ? 'var(--thread)' : 'var(--bg)'}
                            style={{ transition: 'fill 0.25s var(--ease-settle)' }}
                        />
                    );
                })}
            </svg>
        </div>
    );
};

export default ThreadTrack;
