import type { ElementType, HTMLAttributes, ReactNode } from 'react';

type GlassVariant = 'default' | 'strong' | 'subtle';

interface GlassPanelProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  variant?: GlassVariant;
  hoverable?: boolean;
  specular?: boolean;
  as?: ElementType;
  className?: string;
}

const variantClasses: Record<GlassVariant, string> = {
  default:
    'bg-[rgba(20,22,31,0.64)] border-[rgba(235,239,255,0.14)] backdrop-blur-[22px]',
  strong:
    'bg-[rgba(16,18,26,0.82)] border-[rgba(235,239,255,0.18)] backdrop-blur-[26px]',
  subtle:
    'bg-[rgba(20,22,31,0.42)] border-[rgba(235,239,255,0.10)] backdrop-blur-[16px]',
};

export const GlassPanel = ({
  children,
  variant = 'default',
  hoverable = false,
  specular = true,
  as: Component = 'div',
  className = '',
  ...rest
}: GlassPanelProps) => {
  return (
    <Component
      className={`relative overflow-hidden rounded-[22px] border shadow-[0_20px_70px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.07)] transition-all duration-200 ${variantClasses[variant]} ${
        hoverable
          ? 'hover:-translate-y-1 hover:border-[#8975FF]/40 hover:shadow-[0_20px_70px_rgba(0,0,0,0.45),0_0_36px_rgba(126,111,255,0.16),inset_0_1px_0_rgba(255,255,255,0.12)] active:scale-[0.98] touch-manipulation'
          : ''
      } ${className}`}
      {...rest}
    >
      {specular && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}
      {children}
    </Component>
  );
};

export default GlassPanel;
