import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC, MouseEvent } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { SplitText } from 'gsap/SplitText';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { startLenis, stopLenis } from '../../motion/SmoothScroll';

gsap.registerPlugin(MotionPathPlugin, SplitText);

interface EntranceExperienceProps {
  locale?: 'en' | 'id';
  onComplete: () => void;
}

type ScenePhase = 'activation' | 'card' | 'revealing' | 'welcome' | 'unlocked';

export const EntranceExperience: FC<EntranceExperienceProps> = ({
  locale = 'en',
  onComplete,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardAnchorRef = useRef<HTMLDivElement>(null);
  const stringPathRef = useRef<SVGPathElement>(null);
  const stringDotRef = useRef<SVGCircleElement>(null);
  const revealLayerRef = useRef<HTMLDivElement>(null);
  const mascotGroupRef = useRef<HTMLDivElement>(null);
  const welcomeTextRef = useRef<HTMLHeadingElement>(null);
  const welcomeSubRef = useRef<HTMLDivElement>(null);
  const splitInstanceRef = useRef<SplitText | null>(null);
  const hasTriggeredPullRef = useRef(false);
  const autoUnlockTimerRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<ScenePhase>('activation');
  const [cardInteractive, setCardInteractive] = useState(false);

  // Framer Motion magnetic tilt values (Scene 03)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 180, damping: 20, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 180, damping: 20, mass: 0.6 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  // Subtle background mouse parallax
  const bgParallaxX = useTransform(smoothX, [-0.5, 0.5], [12, -12]);
  const bgParallaxY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  const finishEntrance = useCallback(() => {
    if (autoUnlockTimerRef.current) {
      window.clearTimeout(autoUnlockTimerRef.current);
      autoUnlockTimerRef.current = null;
    }
    setPhase('unlocked');
    const el = rootRef.current;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!el || prefersReduced) {
      startLenis();
      onComplete();
      return;
    }
    gsap.to(el, {
      opacity: 0,
      duration: 0.55,
      ease: 'power2.inOut',
      onComplete: () => {
        startLenis();
        onComplete();
      },
    });
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    if (autoUnlockTimerRef.current) {
      window.clearTimeout(autoUnlockTimerRef.current);
      autoUnlockTimerRef.current = null;
    }
    gsap.killTweensOf(rootRef.current);
    finishEntrance();
  }, [finishEntrance]);

  // Lock Lenis scroll on mount & run Scene 01 -> Scene 02
  useEffect(() => {
    if (typeof window === 'undefined') return;

    stopLenis();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      // Show Greeting Card immediately ready to tap/click without heavy animations
      setPhase('card');
      setCardInteractive(true);
      if (cardAnchorRef.current) {
        gsap.set(cardAnchorRef.current, { y: '0vh', rotation: 0, opacity: 1 });
      }
      if (stringPathRef.current) {
        gsap.set(stringPathRef.current, { opacity: 1 });
      }
      return () => {
        if (autoUnlockTimerRef.current) {
          window.clearTimeout(autoUnlockTimerRef.current);
        }
        startLenis();
      };
    }

    const ctx = gsap.context(() => {
      const introTl = gsap.timeline();

      // Scene 01: Activation (grid + FC logo shards + glitch)
      introTl
        .fromTo(
          '.fc-activation-grid',
          { opacity: 0, scale: 1.08 },
          { opacity: 0.45, scale: 1, duration: 0.75, ease: 'power2.out' }
        )
        .fromTo(
          '.fc-shard-logo',
          { opacity: 0, scale: 0.7, filter: 'blur(10px)' },
          {
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.55,
            ease: 'power3.out',
          },
          '-=0.45'
        )
        .to(
          '.fc-activation-glitch',
          {
            opacity: 0.85,
            x: () => (Math.random() > 0.5 ? 6 : -6),
            duration: 0.08,
            repeat: 3,
            yoyo: true,
          },
          '-=0.15'
        )
        .to('.fc-activation-stage', {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.in',
          onComplete: () => setPhase('card'),
        });

      // Scene 02: Greeting Card Pendulum Drop + SVG String MotionPath
      if (cardAnchorRef.current) {
        introTl.fromTo(
          cardAnchorRef.current,
          { y: '-105vh', rotation: -6, opacity: 0 },
          {
            y: '0vh',
            rotation: 0,
            opacity: 1,
            duration: 1.35,
            ease: 'elastic.out(1, 0.52)',
            onStart: () => setCardInteractive(true),
          },
          '-=0.05'
        );
      }

      if (stringDotRef.current && stringPathRef.current) {
        introTl.fromTo(
          stringPathRef.current,
          { attr: { d: 'M 100 0 Q 92 110 100 220' }, opacity: 0 },
          {
            attr: { d: 'M 100 0 Q 100 110 100 220' },
            opacity: 1,
            duration: 1.1,
            ease: 'elastic.out(1, 0.55)',
          },
          '<'
        );
        introTl.to(
          stringDotRef.current,
          {
            motionPath: {
              path: stringPathRef.current,
              align: stringPathRef.current,
              alignOrigin: [0.5, 0.5],
              start: 0,
              end: 1,
            },
            duration: 0.9,
            ease: 'power2.out',
          },
          '<'
        );
      }
    }, rootRef);

    return () => {
      splitInstanceRef.current?.revert();
      ctx.revert();
      if (autoUnlockTimerRef.current) {
        window.clearTimeout(autoUnlockTimerRef.current);
      }
      startLenis();
    };
  }, [onComplete]);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardInteractive || hasTriggeredPullRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handleCardMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  // Scene 04 -> 05 -> 06: Pull & Reveal -> Welcome -> Hero Unlocked
  const handleEnterExperience = useCallback(() => {
    if (hasTriggeredPullRef.current) return;
    hasTriggeredPullRef.current = true;
    setCardInteractive(false);
    setPhase('revealing');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      if (cardAnchorRef.current) {
        cardAnchorRef.current.style.zIndex = '0';
        cardAnchorRef.current.style.pointerEvents = 'none';
        gsap.set(cardAnchorRef.current, { opacity: 0 });
      }
      if (revealLayerRef.current) {
        gsap.set(revealLayerRef.current, {
          clipPath: 'circle(150% at 50% 50%)',
          opacity: 1,
        });
      }
      if (mascotGroupRef.current) {
        gsap.set(mascotGroupRef.current, { scale: 1, y: 0, opacity: 1 });
      }
      if (welcomeSubRef.current) {
        gsap.set(welcomeSubRef.current, { y: 0, opacity: 1 });
      }
      setPhase('welcome');
      autoUnlockTimerRef.current = window.setTimeout(() => {
        finishEntrance();
      }, 1800);
      return;
    }

    const revealTl = gsap.timeline();

    // 1. Card pulled up
    if (cardAnchorRef.current) {
      revealTl.to(
        cardAnchorRef.current,
        {
          y: '-150vh',
          rotation: 12,
          duration: 0.8,
          ease: 'power4.in',
          onComplete: () => {
            if (cardAnchorRef.current) {
              cardAnchorRef.current.style.zIndex = '0';
              cardAnchorRef.current.style.pointerEvents = 'none';
            }
          },
        },
        'start'
      );
    }

    // 2. String retracts along MotionPath
    if (stringPathRef.current) {
      revealTl.to(
        stringPathRef.current,
        {
          motionPath: {
            path: [
              { x: 0, y: 0 },
              { x: 8, y: -60 },
              { x: 0, y: -220 },
            ],
            curviness: 1.5,
          },
          opacity: 0,
          duration: 0.7,
          ease: 'power4.in',
        },
        'start'
      );
    }

    // 3. Background Clip-Path Reveal (circle 0% -> 150%)
    if (revealLayerRef.current) {
      revealTl.fromTo(
        revealLayerRef.current,
        { clipPath: 'circle(0% at 50% 50%)', opacity: 1 },
        {
          clipPath: 'circle(150% at 50% 50%)',
          duration: 1.0,
          ease: 'power2.inOut',
          onStart: () => setPhase('welcome'),
        },
        'start+=0.18'
      );
    }

    // 4. Mascot + Robot Companion Parallax Depth In
    if (mascotGroupRef.current) {
      revealTl.fromTo(
        mascotGroupRef.current,
        { scale: 0.86, y: 64, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 1.05, ease: 'power3.out' },
        'start+=0.38'
      );
    }

    // 5. WELCOME Typography SplitText Stagger
    if (welcomeTextRef.current) {
      try {
        splitInstanceRef.current = new SplitText(welcomeTextRef.current, {
          type: 'chars',
        });
        revealTl.from(
          splitInstanceRef.current.chars,
          {
            y: 72,
            opacity: 0,
            stagger: 0.05,
            duration: 0.72,
            ease: 'back.out(1.7)',
          },
          'start+=0.55'
        );
      } catch {
        revealTl.fromTo(
          welcomeTextRef.current,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
          'start+=0.55'
        );
      }
    }

    if (welcomeSubRef.current) {
      revealTl.fromTo(
        welcomeSubRef.current,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power2.out',
          onComplete: () => {
            // Scene 06 auto-unlock after user sees Welcome, or immediately via Explore CTA
            autoUnlockTimerRef.current = window.setTimeout(() => {
              finishEntrance();
            }, 2200);
          },
        },
        'start+=0.95'
      );
    }
  }, [finishEntrance]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Fills Code Entrance Experience"
      className="fixed inset-0 z-[100] overflow-hidden bg-[#060913] text-[#F4F5FA] select-none"
      style={{ willChange: 'opacity' }}
    >
      {/* Background: Perspective Digital Grid + Ambient Cyan/Blue Particles */}
      <motion.div
        style={{ x: bgParallaxX, y: bgParallaxY }}
        className="pointer-events-none absolute inset-[-24px]"
        aria-hidden="true"
      >
        <div
          className="fc-activation-grid absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56, 189, 248, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(137, 117, 255, 0.14) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            transform: 'perspective(900px) rotateX(28deg) scale(1.25)',
            transformOrigin: 'center 75%',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(34, 211, 238, 0.12), rgba(102, 139, 255, 0.08) 38%, rgba(6, 9, 19, 0.94) 76%)',
          }}
        />
        {/* Subtle horizontal glitch scanline */}
        <div className="fc-activation-glitch pointer-events-none absolute inset-x-0 top-[46%] h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent opacity-0" />
      </motion.div>

      {/* Discrete Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="fixed top-5 right-5 z-[120] rounded-full border border-white/15 bg-[#0D111E]/80 px-4 py-1.5 text-xs font-medium tracking-wider uppercase text-[#A1A8B8] backdrop-blur-md transition-all duration-200 hover:border-cyan-400/50 hover:text-white hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation cursor-pointer"
      >
        {locale === 'id' ? 'Lewati' : 'Skip'}
      </button>

      {/* SCENE 01: Activation Logo Shard */}
      <div
        className={`fc-activation-stage pointer-events-none absolute inset-0 flex flex-col items-center justify-center transition-opacity ${
          phase === 'activation' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="fc-shard-logo relative flex h-24 w-24 items-center justify-center rounded-3xl border border-cyan-400/35 bg-[#0B1020]/90 shadow-[0_0_60px_rgba(34,211,238,0.28)]">
          <img
            src="/assets/brand/fillscode-symbol-white.svg"
            alt="Fills Code"
            className="h-12 w-12 object-contain"
          />
          <span className="absolute -inset-2 rounded-[28px] border border-cyan-400/20 animate-ping" />
        </div>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.28em] text-cyan-300/80">
          Initializing Studio...
        </p>
      </div>

      {/* SCENE 02 & 03: Pendulum Greeting Card + SVG String */}
      <div
        ref={cardAnchorRef}
        style={{ willChange: 'transform' }}
        className="pointer-events-auto absolute inset-0 z-30 flex flex-col items-center justify-center px-4"
      >
        {/* SVG Pendulum String */}
        <svg
          viewBox="0 0 200 220"
          className="pointer-events-none -mt-36 -mb-1 h-44 w-40 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fcStringGrad" gradientUnits="userSpaceOnUse" x1="100" y1="-160" x2="100" y2="220">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            ref={stringPathRef}
            d="M 100 -160 Q 100 30 100 220"
            stroke="url(#fcStringGrad)"
            strokeWidth="2.5"
            fill="none"
          />
          <circle ref={stringDotRef} cx="100" cy="220" r="4.5" fill="#22D3EE" />
        </svg>

        {/* Interactive Magnetic Card */}
        <motion.div
          role="button"
          tabIndex={0}
          aria-label="Enter the Experience"
          onClick={handleEnterExperience}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEnterExperience();
            }
          }}
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          style={{
            rotateX,
            rotateY,
            transformPerspective: 900,
            willChange: 'transform',
          }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="entrance-card pointer-events-auto touch-manipulation group relative w-full max-w-[360px] cursor-pointer rounded-[28px] border border-cyan-400/35 bg-[#090D1A]/95 p-7 text-center shadow-[0_0_50px_rgba(34,211,238,0.18),0_28px_70px_rgba(0,0,0,0.75)] transition-shadow duration-300 hover:border-cyan-300/70 hover:shadow-[0_0_72px_rgba(34,211,238,0.42),0_28px_70px_rgba(0,0,0,0.85)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
        >
          {/* Pulsing cyan energy ring on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[1px] rounded-[28px] border border-cyan-400/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-hover:animate-pulse"
          />

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-400/20 via-[#668BFF]/15 to-[#8975FF]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
            <img
              src="/assets/brand/fillscode-symbol-white.svg"
              alt="Fills Code"
              className="h-9 w-9 object-contain"
            />
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan-300/90">
            Fills Code Studio
          </p>

          <h2 className="mt-2.5 text-xl sm:text-2xl font-bold tracking-[0.06em] text-white">
            ENTER THE EXPERIENCE
          </h2>

          <p className="mt-2 text-xs text-[#A1A8B8]">
            {locale === 'id'
              ? 'Klik kartu untuk membuka portofolio'
              : 'Click card to unlock the experience'}
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition-colors group-hover:bg-cyan-400/20">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span>{locale === 'id' ? 'Mulai' : 'Initialize'}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </motion.div>
      </div>

      {/* SCENE 04 & 05: Clip-Path Reveal Layer + Developer Mascot & Robot Companion + WELCOME */}
      <div
        ref={revealLayerRef}
        style={{
          clipPath: 'circle(0% at 50% 50%)',
          willChange: 'clip-path, transform',
        }}
        className="hero-background absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-b from-[#070B18] via-[#0B1228] to-[#08090D] px-6 text-center opacity-0"
      >
        {/* Mascot & Robot Companion Group */}
        <div
          ref={mascotGroupRef}
          style={{ willChange: 'transform, opacity' }}
          className="mascot-group relative mb-6 flex items-end justify-center gap-4 sm:gap-6"
        >
          {/* Developer Mascot SVG (dark hair w/ blue highlight, navy outfit, headphones) */}
          <svg
            viewBox="0 0 180 190"
            className="h-36 w-36 sm:h-44 sm:w-44 drop-shadow-[0_18px_40px_rgba(34,211,238,0.2)]"
            aria-label="Fills Code Developer Mascot"
          >
            <defs>
              <linearGradient id="fcOutfit" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E3A8A" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
              <linearGradient id="fcHairHi" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#818CF8" />
              </linearGradient>
            </defs>
            {/* Torso / Navy-blue hoodie */}
            <path
              d="M36 182 C38 140, 62 126, 90 126 C118 126, 142 140, 144 182 Z"
              fill="url(#fcOutfit)"
              stroke="#38BDF8"
              strokeOpacity="0.35"
              strokeWidth="2"
            />
            <text
              x="90"
              y="165"
              textAnchor="middle"
              fill="#38BDF8"
              fontSize="14"
              fontWeight="700"
              fontFamily="monospace"
            >
              &lt;FC/&gt;
            </text>
            {/* Neck & Face */}
            <rect x="78" y="106" width="24" height="22" rx="10" fill="#F3D2B3" />
            <circle cx="90" cy="82" r="34" fill="#F7DEC4" />
            {/* Dark Hair + Electric Blue Highlight */}
            <path
              d="M54 80 C52 48, 72 34, 92 34 C114 34, 128 50, 126 80 C120 62, 106 54, 90 54 C74 54, 60 62, 54 80 Z"
              fill="#0F172A"
            />
            <path
              d="M66 56 C78 44, 98 44, 112 56"
              stroke="url(#fcHairHi)"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Friendly Eyes & Smile */}
            <circle cx="77" cy="83" r="3.5" fill="#0F172A" />
            <circle cx="103" cy="83" r="3.5" fill="#0F172A" />
            <path
              d="M82 96 Q90 103 98 96"
              stroke="#0F172A"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Headphones */}
            <path
              d="M52 80 C52 44, 128 44, 128 80"
              stroke="#38BDF8"
              strokeWidth="4"
              fill="none"
            />
            <rect x="44" y="68" width="12" height="26" rx="6" fill="#1E293B" stroke="#22D3EE" strokeWidth="2" />
            <rect x="124" y="68" width="12" height="26" rx="6" fill="#1E293B" stroke="#22D3EE" strokeWidth="2" />
          </svg>

          {/* Robot Companion (Filo) */}
          <img
            src="/assets/brand/fillscode-robot-launch.svg"
            alt="Filo"
            className="h-24 w-24 sm:h-28 sm:w-28 object-contain drop-shadow-[0_14px_30px_rgba(34,211,238,0.28)]"
          />
        </div>

        {/* WELCOME SplitText Heading */}
        <h1
          ref={welcomeTextRef}
          className="welcome-text overflow-hidden text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.14em] text-white"
        >
          WELCOME
        </h1>

        <div ref={welcomeSubRef} className="mt-4 flex flex-col items-center gap-5 opacity-0">
          <p className="max-w-md text-sm sm:text-base text-[#A1A8B8]">
            {locale === 'id'
              ? 'Studio pengembangan web kreatif & desain produk — Build. Design. Innovate.'
              : 'Creative web engineering & product design studio — Build. Design. Innovate.'}
          </p>

          <button
            type="button"
            onClick={finishEntrance}
            className="inline-flex items-center gap-2 rounded-full bg-[#F4F5FA] px-6 py-3 text-sm font-semibold text-[#08090D] shadow-[0_0_32px_rgba(34,211,238,0.35)] transition-all duration-200 hover:scale-105 hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation cursor-pointer"
          >
            <span>{locale === 'id' ? 'Jelajahi Portofolio' : 'Explore Portfolio'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EntranceExperience;
