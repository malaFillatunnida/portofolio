import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { startLenis, stopLenis } from '../../motion/SmoothScroll';

gsap.registerPlugin(SplitText);

/**
 * EntranceExperience — rewrites the inspiration video's entrance mechanic
 * (dark square mark assembles -> blue->violet glow morph/pulse -> wide
 * horizontal wordmark lockup that settles) with Fills Code's identity:
 * dark `#08090D` backdrop and a violet/blue glow ramp
 * (`#5B72D6` -> `#8975FF` -> `#A99BFF`).
 *
 * Total runtime ~6.4s:
 *   Scene A  0.00 - 0.90  mark assembles from clip-path shards
 *   Scene B  0.90 - 2.10  glow color-cycle + scale grow + blur->sharp
 *   Scene C  2.10 - 3.00  peak glow, max scale
 *   Scene D  3.00 - 4.40  mark shrinks / dissolves -> transition to lockup
 *   Scene E  4.40 - 6.20  "FILLS CODE" wordmark lockup via SplitText + Filo
 *
 * Fail-open: all layers are rendered visible by default. GSAP only ever
 * tweens transform/opacity/clip-path/filter (never width/height/top/left).
 * If GSAP throws at any point we fall back to the fully-visible final
 * lockup so content is never permanently hidden.
 */

interface EntranceExperienceProps {
  locale?: 'en' | 'id';
  onComplete: () => void;
}

const BG = '#08090D';
const TEXT = '#F4F5FA';
const BLUE = '#5B72D6';
const MID = '#8975FF';
const BRIGHT = '#A99BFF';

const SHARD_COUNT = 5;

// --- tiny color helpers (filter drop-shadow color ramp) -------------------
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}
function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}
/** 3-stop ramp: BLUE -> MID -> BRIGHT across p in [0,1]. */
function ramp(p: number): string {
  const t = Math.min(1, Math.max(0, p));
  return t <= 0.5 ? mixHex(BLUE, MID, t / 0.5) : mixHex(MID, BRIGHT, (t - 0.5) / 0.5);
}

export const EntranceExperience: FC<EntranceExperienceProps> = ({ locale = 'en', onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const markStageRef = useRef<HTMLDivElement>(null);
  const markWrapRef = useRef<HTMLDivElement>(null);
  const markGlowRef = useRef<HTMLDivElement>(null);
  const glowBlueRef = useRef<HTMLDivElement>(null);
  const glowMidRef = useRef<HTMLDivElement>(null);
  const glowBrightRef = useRef<HTMLDivElement>(null);
  const solidLogoRef = useRef<HTMLImageElement>(null);
  const lockupStageRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLHeadingElement>(null);
  const filoRef = useRef<HTMLImageElement>(null);
  const splitRef = useRef<SplitText | null>(null);
  const finishedRef = useRef(false);
  const autoFinishRef = useRef<number | null>(null);

  // Lets reduced-motion / fail-open show the final lockup immediately.
  const [showLockup, setShowLockup] = useState(false);

  const finishEntrance = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (autoFinishRef.current) {
      window.clearTimeout(autoFinishRef.current);
      autoFinishRef.current = null;
    }

    const el = rootRef.current;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Unlock scroll synchronously and unconditionally — never let the page stay
    // frozen because a tween was throttled or killed.
    startLenis();
    onComplete();

    // Fade the overlay out purely cosmetically; unlocking already happened.
    if (el && !prefersReduced) {
      gsap.to(el, { opacity: 0, duration: 0.35, ease: 'power2.inOut' });
    }
  }, [onComplete]);

  /** Fail-open: cancel every tween and force the final lockup visible. */
  const failOpen = useCallback(() => {
    try {
      gsap.killTweensOf(rootRef.current);
      splitRef.current?.revert();
    } catch {
      /* ignore */
    }
    setShowLockup(true);
    if (markStageRef.current) markStageRef.current.style.opacity = '0';
    if (lockupStageRef.current) lockupStageRef.current.style.opacity = '1';
    if (filoRef.current) filoRef.current.style.opacity = '1';
    if (rootRef.current) rootRef.current.style.opacity = '1';
    if (autoFinishRef.current) window.clearTimeout(autoFinishRef.current);
    autoFinishRef.current = window.setTimeout(() => finishEntrance(), 1800);
  }, [finishEntrance]);

  const handleSkip = useCallback(() => {
    if (finishedRef.current) return;
    try {
      gsap.killTweensOf(rootRef.current);
    } catch {
      /* ignore */
    }
    finishEntrance();
  }, [finishEntrance]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    stopLenis();

    // Absolute failsafe: scroll must ALWAYS unlock, even if GSAP tweens are
    // throttled, killed, or never fire onComplete (backgrounded tab, rAF stall).
    const hardUnlock = window.setTimeout(() => finishEntrance(), 7000);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // --- Reduced motion: show the final lockup immediately, no heavy anim ---
    if (prefersReduced) {
      setShowLockup(true);
      if (markStageRef.current) markStageRef.current.style.opacity = '0';
      if (lockupStageRef.current) {
        lockupStageRef.current.style.opacity = '1';
        lockupStageRef.current.style.transform = 'scale(1)';
      }
      if (filoRef.current) {
        filoRef.current.style.opacity = '1';
        filoRef.current.style.transform = 'translateX(0) scale(1)';
      }
      autoFinishRef.current = window.setTimeout(() => finishEntrance(), 1600);
      return () => {
        window.clearTimeout(hardUnlock);
        if (autoFinishRef.current) window.clearTimeout(autoFinishRef.current);
        startLenis();
      };
    }

    let ctx: gsap.Context | null = null;
    try {
      const shards = rootRef.current
        ? Array.from(rootRef.current.querySelectorAll<HTMLElement>('.fc-ent-shard'))
        : [];

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: () => {
            setShowLockup(true);
            autoFinishRef.current = window.setTimeout(() => finishEntrance(), 250);
          },
        });

        // ================= SCENE A (0.00 - 0.90) =========================
        // Mark assembles from clip-path shards converging to center.
        tl.set(markStageRef.current, { opacity: 1 });
        shards.forEach((shard, i) => {
          const dir = i - (SHARD_COUNT - 1) / 2; // -2..2
          tl.fromTo(
            shard,
            {
              opacity: 0,
              y: dir * 34,
              rotation: dir * 5,
              scale: 1.08,
              filter: 'blur(10px)',
            },
            {
              opacity: 1,
              y: 0,
              rotation: 0,
              scale: 1,
              filter: 'blur(0px)',
              duration: 0.62,
              ease: 'power3.out',
            },
            0.02 + i * 0.07
          );
        });
        // Solid layer seals the seams of the assembled shards.
        tl.fromTo(
          solidLogoRef.current,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' },
          0.5
        );

        // ================= SCENE B (0.90 - 2.10) =========================
        // Glow color-cycle (blue -> violet) + scale grow + blur -> sharp.
        tl.fromTo(
          markWrapRef.current,
          { scale: 0.86, filter: 'blur(12px)' },
          { scale: 1.1, filter: 'blur(0px)', duration: 1.2, ease: 'power3.out' },
          0.9
        );
        tl.fromTo(glowBlueRef.current, { opacity: 0 }, { opacity: 0.85, duration: 0.7 }, 0.9);
        tl.fromTo(glowMidRef.current, { opacity: 0 }, { opacity: 0.9, duration: 0.9 }, 1.25);
        tl.to(glowBlueRef.current, { opacity: 0.35, duration: 0.6 }, 1.7);
        // Live drop-shadow color ramp on the mark (filter only).
        const rampProxy = { p: 0 };
        tl.to(
          rampProxy,
          {
            p: 1,
            duration: 1.2,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (markGlowRef.current) {
                const c = ramp(rampProxy.p);
                markGlowRef.current.style.filter = `drop-shadow(0 0 34px ${c}) drop-shadow(0 0 12px ${c})`;
              }
            },
          },
          0.9
        );

        // ================= SCENE C (2.10 - 3.00) =========================
        // Peak glow + maximum scale (violet apex).
        tl.to(markWrapRef.current, { scale: 1.2, duration: 0.9, ease: 'power2.inOut' }, 2.1);
        tl.fromTo(glowBrightRef.current, { opacity: 0 }, { opacity: 1, duration: 0.9 }, 2.1);
        tl.to(glowMidRef.current, { opacity: 0.6, duration: 0.9 }, 2.1);

        // ================= SCENE D (3.00 - 4.40) =========================
        // Mark shrinks & dissolves, handing off to the lockup.
        tl.to(markWrapRef.current, { scale: 0.5, duration: 1.1, ease: 'power3.in' }, 3.0);
        tl.to(markStageRef.current, { opacity: 0, duration: 0.7, ease: 'power2.in' }, 3.6);

        // ================= SCENE E (4.40 - 6.20) =========================
        // Horizontal "FILLS CODE" lockup (wide ~5.5:1) via SplitText + Filo.
        tl.set(lockupStageRef.current, { opacity: 1 }, 4.4);
        tl.fromTo(
          lockupStageRef.current,
          { scale: 1.04 },
          { scale: 1, duration: 0.8, ease: 'power3.out' },
          4.4
        );
        if (lockupRef.current) {
          try {
            splitRef.current = new SplitText(lockupRef.current, { type: 'chars' });
            tl.from(
              splitRef.current.chars,
              {
                yPercent: 120,
                opacity: 0,
                rotationX: -70,
                stagger: 0.045,
                duration: 0.7,
                ease: 'back.out(1.7)',
              },
              4.55
            );
          } catch {
            tl.fromTo(
              lockupRef.current,
              { y: 34, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
              4.55
            );
          }
        }
        // Settle: the whole lockup shrinks slightly at the very end.
        tl.to(lockupStageRef.current, { scale: 0.94, duration: 0.5, ease: 'power2.out' }, 5.7);

        // Filo mascot glides in from the right edge.
        tl.fromTo(
          filoRef.current,
          { opacity: 0, x: 80, scale: 0.85 },
          { opacity: 1, x: 0, scale: 1, duration: 1.0, ease: 'power3.out' },
          4.9
        );
      }, rootRef);
    } catch {
      failOpen();
      return () => {
        window.clearTimeout(hardUnlock);
        startLenis();
      };
    }

    return () => {
      window.clearTimeout(hardUnlock);
      try {
        splitRef.current?.revert();
      } catch {
        /* ignore */
      }
      ctx?.revert();
      if (autoFinishRef.current) window.clearTimeout(autoFinishRef.current);
      startLenis();
    };
  }, [failOpen, finishEntrance]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Fills Code Entrance Experience"
      className="fixed inset-0 z-[100] select-none overflow-hidden"
      style={{ backgroundColor: BG, color: TEXT, willChange: 'opacity' }}
    >
      {/* Always-visible Skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className="fixed top-5 right-5 z-[120] cursor-pointer touch-manipulation rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(14,16,24,0.72)] px-4 py-1.5 text-xs font-medium tracking-wider uppercase text-[#A1A8B8] backdrop-blur-md transition-all duration-200 hover:border-[rgba(137,117,255,0.55)] hover:text-white hover:shadow-[0_0_24px_rgba(137,117,255,0.32)] active:scale-95"
      >
        {locale === 'id' ? 'Lewati' : 'Skip'}
      </button>

      {/* ============ SCENES A-D: assembling mark + glow morph ============ */}
      <div
        ref={markStageRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        style={{ willChange: 'opacity' }}
      >
        {/* Color-cycle glow layers (crossfaded via opacity) */}
        <div
          ref={glowBlueRef}
          aria-hidden="true"
          className="absolute h-[340px] w-[340px] rounded-full opacity-0"
          style={{ background: `radial-gradient(circle, ${BLUE}88 0%, transparent 62%)`, willChange: 'opacity' }}
        />
        <div
          ref={glowMidRef}
          aria-hidden="true"
          className="absolute h-[380px] w-[380px] rounded-full opacity-0"
          style={{ background: `radial-gradient(circle, ${MID}88 0%, transparent 62%)`, willChange: 'opacity' }}
        />
        <div
          ref={glowBrightRef}
          aria-hidden="true"
          className="absolute h-[440px] w-[440px] rounded-full opacity-0"
          style={{ background: `radial-gradient(circle, ${BRIGHT}aa 0%, transparent 64%)`, willChange: 'opacity' }}
        />

        {/* Mark wrapper — carries scale/blur + live drop-shadow color ramp */}
        <div
          ref={markWrapRef}
          className="relative h-[150px] w-[160px]"
          style={{ willChange: 'transform, filter' }}
        >
          <div ref={markGlowRef} className="absolute inset-0">
            {Array.from({ length: SHARD_COUNT }).map((_, i) => {
              const top = (i * 100) / SHARD_COUNT;
              const bottom = 100 - ((i + 1) * 100) / SHARD_COUNT;
              return (
                <img
                  key={i}
                  src="/assets/brand/fillscode-symbol-white.svg"
                  alt=""
                  aria-hidden="true"
                  className="fc-ent-shard absolute inset-0 h-full w-full object-contain"
                  style={{
                    clipPath: `inset(${top}% 0% ${bottom}% 0%)`,
                    willChange: 'transform, opacity, filter',
                  }}
                />
              );
            })}
            {/* Solid seal layer covering shard seams */}
            <img
              ref={solidLogoRef}
              src="/assets/brand/fillscode-symbol-white.svg"
              alt="Fills Code"
              className="absolute inset-0 h-full w-full object-contain"
              style={{ opacity: 0, willChange: 'transform, opacity' }}
            />
          </div>
        </div>
      </div>

      {/* ============ SCENE E: horizontal wordmark lockup + Filo ========== */}
      <div
        ref={lockupStageRef}
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6"
        style={{ opacity: 0, willChange: 'transform, opacity' }}
      >
        {/* Wide horizontal lockup (~5.5:1) */}
        <div className="flex items-center gap-3 sm:gap-4">
          <img
            src="/assets/brand/fillscode-symbol-white.svg"
            alt=""
            aria-hidden="true"
            className="h-8 w-8 shrink-0 object-contain sm:h-10 sm:w-10"
          />
          <h1
            ref={lockupRef}
            className="overflow-hidden whitespace-nowrap font-bold leading-none text-white"
            style={{
              fontSize: 'clamp(2rem, 7vw, 4.5rem)',
              letterSpacing: '0.06em',
            }}
          >
            FILLS CODE
          </h1>
        </div>

        {/* Wide accent underline for the horizontal lockup feel */}
        <div
          aria-hidden="true"
          className="mt-3 h-[2px] w-[clamp(240px,42vw,560px)] rounded-full"
          style={{ background: `linear-gradient(90deg, transparent, ${MID}, ${BRIGHT}, transparent)` }}
        />

        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.32em] text-[#A1A8B8]">
          Build. Design. Innovate.
        </p>

        {/* Filo mascot entering from the side */}
        <img
          ref={filoRef}
          src="/assets/brand/fillscode-robot-launch.svg"
          alt="Filo"
          className="absolute right-[6%] bottom-[12%] h-24 w-24 object-contain sm:h-32 sm:w-32"
          style={{
            opacity: 0,
            filter: `drop-shadow(0 14px 34px ${MID}66)`,
            willChange: 'transform, opacity',
          }}
        />
      </div>

      {/* Screen-reader hint for the final state */}
      {showLockup && (
        <span className="sr-only">
          {locale === 'id' ? 'Selamat datang di Fills Code' : 'Welcome to Fills Code'}
        </span>
      )}
    </div>
  );
};

export default EntranceExperience;
