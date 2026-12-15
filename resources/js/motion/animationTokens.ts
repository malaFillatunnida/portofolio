import type { Transition, Variants } from 'motion/react';

export const motionTokens = {
    fast: 0.16,
    base: 0.28,
    enter: 0.65,
    cinematic: 1.0,
    slowLoop: 6.0,
    stagger: 0.07,
    easeOut: 'power3.out',
    easeInOut: 'power2.inOut',
    easeOutBezier: [0.22, 1, 0.36, 1] as const,
    easeInOutBezier: [0.65, 0, 0.35, 1] as const,
    spring: {
        type: 'spring' as const,
        stiffness: 120,
        damping: 18,
        mass: 0.8,
    },
} as const;

export const defaultEnterTransition: Transition = {
    duration: motionTokens.enter,
    ease: motionTokens.easeOutBezier,
};

export const fastHoverTransition: Transition = {
    duration: motionTokens.fast,
    ease: motionTokens.easeOutBezier,
};

export const fadeUpVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 24,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: defaultEnterTransition,
    },
};

export const staggerContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: motionTokens.stagger,
            delayChildren: 0.05,
        },
    },
};
