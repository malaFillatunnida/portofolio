import { useEffect, useId, useRef, useState } from 'react';
import type { FC } from 'react';
import { useMotionMode } from '../../motion/motionMode';

interface WeaveFieldProps {
    /** Progress in range 0..0.35 controlling weft row reveal from top to bottom */
    weaveProgress?: number;
    className?: string;
}

const THREAD_PITCH = 8; // 6-10px thread pitch at DPR 1
const MAX_WEAVE_PROGRESS = 0.35;

export const WeaveField: FC<WeaveFieldProps> = ({ weaveProgress = MAX_WEAVE_PROGRESS, className = '' }) => {
    const { mode } = useMotionMode();
    const patternId = useId().replace(/:/g, '');
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const weaveRef = useRef<number>(weaveProgress);
    const [canvasFailed, setCanvasFailed] = useState(false);

    useEffect(() => {
        weaveRef.current = weaveProgress;
    }, [weaveProgress]);

    const useStaticSvg = mode === 'still' || canvasFailed;

    useEffect(() => {
        if (useStaticSvg || typeof window === 'undefined') return;

        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) {
            setCanvasFailed(true);
            return;
        }

        const maxDpr = mode === 'full' ? 1.5 : 1;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let rafId = 0;
        let isRunning = false;
        let inViewport = true;
        let time = 0;
        let lastTimestamp = 0;

        // Normalized pointer in CSS pixels relative to canvas
        const pointer = {
            x: -9999,
            y: -9999,
            targetX: -9999,
            targetY: -9999,
            active: false,
        };

        const resize = () => {
            const rect = container.getBoundingClientRect();
            width = Math.max(1, Math.floor(rect.width));
            height = Math.max(1, Math.floor(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();

        const drawFrame = (ts: number) => {
            if (!isRunning) return;

            const dt = lastTimestamp ? Math.min(0.05, (ts - lastTimestamp) / 1000) : 0.016;
            lastTimestamp = ts;
            time += dt;

            // Smooth pointer follow
            if (pointer.active) {
                pointer.x += (pointer.targetX - pointer.x) * 0.14;
                pointer.y += (pointer.targetY - pointer.y) * 0.14;
            }

            ctx.clearRect(0, 0, width, height);

            const cols = Math.ceil(width / THREAD_PITCH) + 1;
            const rows = Math.ceil(height / THREAD_PITCH) + 1;

            // Map weaveProgress (0..0.35) -> 0..1 weft reveal from top to bottom
            const normalizedWeave = Math.min(1, Math.max(0, weaveRef.current / MAX_WEAVE_PROGRESS));
            const visibleRows = Math.ceil(rows * normalizedWeave);

            const bulgeRadius = 110;
            const bulgeStrength = 3.2;

            // 1. Warp threads (vertical) - subtle <=10% luminance variation over #121A4F
            for (let c = 0; c < cols; c++) {
                const baseX = c * THREAD_PITCH;
                // Slight deterministic thickness & luminance variation per thread
                const seed = Math.sin(c * 12.9898) * 43758.5453;
                const frac = seed - Math.floor(seed);
                const thickness = 1.6 + frac * 1.1; // subtle irregularity
                const alpha = 0.11 + frac * 0.08; // subtle <=10% luminance shift
                const drift = Math.sin(time * 0.45 + c * 0.35) * 0.45;

                ctx.strokeStyle =
                    c % 3 === 0 ? `rgba(91, 114, 214, ${alpha * 0.75})` : `rgba(31, 46, 140, ${alpha * 1.4})`;
                ctx.lineWidth = thickness;
                ctx.beginPath();

                if (pointer.active && Math.abs(baseX - pointer.x) < bulgeRadius) {
                    const stepY = 16;
                    for (let y = 0; y <= height; y += stepY) {
                        const dx = baseX - pointer.x;
                        const dy = y - pointer.y;
                        const dist = Math.hypot(dx, dy);
                        let offsetX = drift;
                        if (dist < bulgeRadius && dist > 0.001) {
                            const falloff = Math.cos((dist / bulgeRadius) * (Math.PI / 2));
                            offsetX += (dx / dist) * falloff * falloff * bulgeStrength;
                        }
                        if (y === 0) ctx.moveTo(baseX + offsetX, y);
                        else ctx.lineTo(baseX + offsetX, y);
                    }
                } else {
                    ctx.moveTo(baseX + drift, 0);
                    ctx.lineTo(baseX + drift, height);
                }
                ctx.stroke();
            }

            // 2. Weft threads (horizontal) - revealed top-to-bottom by weaveProgress
            for (let r = 0; r < visibleRows; r++) {
                const baseY = r * THREAD_PITCH;
                const seed = Math.sin(r * 78.233) * 43758.5453;
                const frac = seed - Math.floor(seed);
                const thickness = 1.6 + frac * 1.1;
                const baseAlpha = 0.055 + frac * 0.045;
                const drift = Math.cos(time * 0.4 + r * 0.3) * 0.45;

                // Soft fade on the leading edge of weft reveal
                const edgeFade = r > visibleRows - 4 && normalizedWeave < 1 ? Math.max(0.15, (visibleRows - r) / 4) : 1;

                ctx.strokeStyle =
                    r % 2 === 0
                        ? `rgba(31, 46, 140, ${baseAlpha * 1.45 * edgeFade})`
                        : `rgba(91, 114, 214, ${baseAlpha * 0.8 * edgeFade})`;
                ctx.lineWidth = thickness;
                ctx.beginPath();

                if (pointer.active && Math.abs(baseY - pointer.y) < bulgeRadius) {
                    const stepX = 16;
                    for (let x = 0; x <= width; x += stepX) {
                        const dx = x - pointer.x;
                        const dy = baseY - pointer.y;
                        const dist = Math.hypot(dx, dy);
                        let offsetY = drift;
                        if (dist < bulgeRadius && dist > 0.001) {
                            const falloff = Math.cos((dist / bulgeRadius) * (Math.PI / 2));
                            offsetY += (dy / dist) * falloff * falloff * bulgeStrength;
                        }
                        if (x === 0) ctx.moveTo(x, baseY + offsetY);
                        else ctx.lineTo(x, baseY + offsetY);
                    }
                } else {
                    ctx.moveTo(0, baseY + drift);
                    ctx.lineTo(width, baseY + drift);
                }
                ctx.stroke();

                // Plain-weave over-under intersection highlight (subtle <=10% luminance)
                if (r % 2 === 0) {
                    ctx.fillStyle = `rgba(91, 114, 214, ${0.045 * edgeFade})`;
                    for (let c = r % 2; c < cols; c += 2) {
                        ctx.fillRect(c * THREAD_PITCH - 1, baseY - 1, 2.5, 2.5);
                    }
                }
            }

            rafId = window.requestAnimationFrame(drawFrame);
        };

        const startLoop = () => {
            if (isRunning || document.hidden || !inViewport) return;
            isRunning = true;
            lastTimestamp = 0;
            rafId = window.requestAnimationFrame(drawFrame);
        };

        const stopLoop = () => {
            isRunning = false;
            if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
            }
        };

        const handleVisibility = () => {
            if (document.hidden) stopLoop();
            else startLoop();
        };

        const handlePointerMove = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            if (x >= -120 && x <= rect.width + 120 && y >= -120 && y <= rect.height + 120) {
                pointer.targetX = x;
                pointer.targetY = y;
                if (!pointer.active) {
                    pointer.x = x;
                    pointer.y = y;
                    pointer.active = true;
                }
            } else {
                pointer.active = false;
            }
        };

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                inViewport = Boolean(entry?.isIntersecting);
                if (inViewport && !document.hidden) startLoop();
                else stopLoop();
            },
            { threshold: 0.01 },
        );

        observer.observe(container);
        window.addEventListener('resize', resize, { passive: true });
        document.addEventListener('visibilitychange', handleVisibility);
        if (mode === 'full') {
            window.addEventListener('pointermove', handlePointerMove, { passive: true });
        }

        startLoop();

        return () => {
            stopLoop();
            observer.disconnect();
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', handleVisibility);
            window.removeEventListener('pointermove', handlePointerMove);
        };
    }, [mode, useStaticSvg]);

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
        >
            {useStaticSvg ? (
                <svg aria-hidden="true" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern
                            id={patternId}
                            width={THREAD_PITCH * 2}
                            height={THREAD_PITCH * 2}
                            patternUnits="userSpaceOnUse"
                        >
                            {/* Warp threads */}
                            <rect x="0" y="0" width="2" height={THREAD_PITCH * 2} fill="#1F2E8C" fillOpacity="0.12" />
                            <rect
                                x={THREAD_PITCH}
                                y="0"
                                width="1.5"
                                height={THREAD_PITCH * 2}
                                fill="#5B72D6"
                                fillOpacity="0.06"
                            />
                            {/* Weft threads */}
                            <rect x="0" y="0" width={THREAD_PITCH * 2} height="2" fill="#1F2E8C" fillOpacity="0.12" />
                            <rect
                                x="0"
                                y={THREAD_PITCH}
                                width={THREAD_PITCH * 2}
                                height="1.5"
                                fill="#5B72D6"
                                fillOpacity="0.06"
                            />
                            {/* Plain weave intersections */}
                            <rect x="0" y="0" width="2.5" height="2.5" fill="#5B72D6" fillOpacity="0.06" />
                            <rect
                                x={THREAD_PITCH}
                                y={THREAD_PITCH}
                                width="2.5"
                                height="2.5"
                                fill="#5B72D6"
                                fillOpacity="0.05"
                            />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill={`url(#${patternId})`} />
                </svg>
            ) : (
                <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
            )}
        </div>
    );
};

export default WeaveField;
