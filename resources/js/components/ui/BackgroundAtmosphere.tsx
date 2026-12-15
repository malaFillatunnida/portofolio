import type { FC } from 'react';

interface BackgroundAtmosphereProps {
    className?: string;
}

export const BackgroundAtmosphere: FC<BackgroundAtmosphereProps> = ({ className = '' }) => {
    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${className}`}
        >
            {/* Base subtle 1px woven grid */}
            <div
                className="absolute inset-0 opacity-[0.06]"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(201, 195, 176, 0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(201, 195, 176, 0.5) 1px, transparent 1px)',
                    backgroundSize: '72px 72px',
                    maskImage: 'radial-gradient(ellipse 85% 75% at 50% 35%, black 30%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 35%, black 30%, transparent 100%)',
                }}
            />

            {/* Benang (thread) lines: dashed stitch seams */}
            <div className="absolute inset-y-0 left-[8%] w-px border-l border-dashed border-kapas-300/10" />
            <div className="absolute inset-y-0 right-[12%] w-px border-l border-dashed border-kapas-300/10" />
            <div className="absolute inset-x-0 top-[62%] h-px border-t border-dashed border-kapas-300/10" />
        </div>
    );
};

export default BackgroundAtmosphere;
