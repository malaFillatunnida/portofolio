import { useCallback, useEffect, useState } from 'react';

export type MotionMode = 'full' | 'lite' | 'still';

const STORAGE_KEY = 'fc_motion_off';

export function getMotionOffPreference(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
        return false;
    }
}

export function setMotionOffPreference(off: boolean): void {
    if (typeof window === 'undefined') return;
    try {
        if (off) {
            window.localStorage.setItem(STORAGE_KEY, '1');
            document.documentElement.dataset.motion = 'off';
        } else {
            window.localStorage.removeItem(STORAGE_KEY);
            delete document.documentElement.dataset.motion;
        }
        window.dispatchEvent(new CustomEvent('fc-motion-change'));
    } catch {
        // Ignore storage errors in restricted environments
    }
}

export function computeMotionMode(): MotionMode {
    if (typeof window === 'undefined') return 'still';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const userOff = getMotionOffPreference();
    if (reduced || userOff) return 'still';

    const wide = window.innerWidth >= 1024;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    return wide && finePointer ? 'full' : 'lite';
}

export function useMotionMode(): {
    mode: MotionMode;
    motionOff: boolean;
    toggleMotionOff: () => void;
} {
    const [mode, setMode] = useState<MotionMode>(() => computeMotionMode());
    const [motionOff, setMotionOff] = useState<boolean>(() => getMotionOffPreference());

    const refresh = useCallback(() => {
        setMotionOff(getMotionOffPreference());
        setMode(computeMotionMode());
    }, []);

    useEffect(() => {
        const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        const mqPointer = window.matchMedia('(pointer: fine)');

        mqReduce.addEventListener('change', refresh);
        mqPointer.addEventListener('change', refresh);
        window.addEventListener('resize', refresh);
        window.addEventListener('fc-motion-change', refresh);

        return () => {
            mqReduce.removeEventListener('change', refresh);
            mqPointer.removeEventListener('change', refresh);
            window.removeEventListener('resize', refresh);
            window.removeEventListener('fc-motion-change', refresh);
        };
    }, [refresh]);

    const toggleMotionOff = useCallback(() => {
        const next = !getMotionOffPreference();
        setMotionOffPreference(next);
        refresh();
    }, [refresh]);

    return { mode, motionOff, toggleMotionOff };
}
