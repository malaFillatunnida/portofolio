import type { FC } from 'react';

interface BackgroundAtmosphereProps {
  className?: string;
}

export const BackgroundAtmosphere: FC<BackgroundAtmosphereProps> = ({
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${className}`}
    >
      {/* Base subtle 1px architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(235, 239, 255, 0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(235, 239, 255, 0.5) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage:
            'radial-gradient(ellipse 85% 75% at 50% 35%, black 30%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 35%, black 30%, transparent 100%)',
        }}
      />

      {/* Radial violet-blue ambient glows */}
      <div
        className="absolute -top-[18%] left-[12%] h-[640px] w-[640px] rounded-full opacity-[0.14] blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(137, 117, 255, 0.85) 0%, rgba(102, 139, 255, 0.35) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute top-[38%] -right-[10%] h-[560px] w-[560px] rounded-full opacity-[0.11] blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(102, 139, 255, 0.8) 0%, rgba(138, 203, 255, 0.25) 50%, transparent 72%)',
        }}
      />
      <div
        className="absolute -bottom-[15%] left-[32%] h-[520px] w-[520px] rounded-full opacity-[0.10] blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(137, 117, 255, 0.7) 0%, transparent 70%)',
        }}
      />

      {/* Orbital arcs */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.10]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle
          cx="1080"
          cy="340"
          r="340"
          stroke="url(#orbitGrad1)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <circle
          cx="1080"
          cy="340"
          r="490"
          stroke="rgba(235, 239, 255, 0.35)"
          strokeWidth="0.75"
        />
        <ellipse
          cx="720"
          cy="480"
          rx="680"
          ry="240"
          transform="rotate(-14 720 480)"
          stroke="url(#orbitGrad2)"
          strokeWidth="0.85"
          strokeDasharray="6 10"
        />
        <defs>
          <linearGradient id="orbitGrad1" x1="740" y1="0" x2="1420" y2="680" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8975FF" stopOpacity="0.8" />
            <stop offset="0.5" stopColor="#668BFF" stopOpacity="0.4" />
            <stop offset="1" stopColor="#8ACBFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="orbitGrad2" x1="40" y1="240" x2="1400" y2="720" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8ACBFF" stopOpacity="0" />
            <stop offset="0.5" stopColor="#8975FF" stopOpacity="0.65" />
            <stop offset="1" stopColor="#668BFF" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Architectural + crosshair markers */}
      <div className="absolute top-[16%] left-[8%] text-[rgba(235,239,255,0.14)] font-mono text-xs leading-none">
        +
      </div>
      <div className="absolute top-[22%] right-[14%] text-[rgba(235,239,255,0.16)] font-mono text-xs leading-none">
        +
      </div>
      <div className="absolute top-[54%] left-[18%] text-[rgba(235,239,255,0.12)] font-mono text-xs leading-none">
        +
      </div>
      <div className="absolute top-[68%] right-[9%] text-[rgba(235,239,255,0.14)] font-mono text-xs leading-none">
        +
      </div>
      <div className="absolute bottom-[14%] left-[44%] text-[rgba(235,239,255,0.10)] font-mono text-xs leading-none">
        +
      </div>

      {/* Subtle noise texture */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
};

export default BackgroundAtmosphere;
