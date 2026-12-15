import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { motionTokens } from './animationTokens';

interface MotionProviderProps {
    children: ReactNode;
}

export function MotionProvider({ children }: MotionProviderProps) {
    return (
        <MotionConfig
            reducedMotion="user"
            transition={{
                duration: motionTokens.base,
                ease: motionTokens.easeOutBezier,
            }}
        >
            {children}
        </MotionConfig>
    );
}
