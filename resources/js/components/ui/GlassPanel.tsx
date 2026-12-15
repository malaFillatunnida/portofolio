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
    default: 'bg-nila-700 border-kapas-300/30',
    strong: 'bg-nila-700 border-kapas-300/40',
    subtle: 'bg-nila-700/70 border-kapas-300/20',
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
            className={`relative overflow-hidden rounded-[6px] border transition-all duration-200 ${variantClasses[variant]} ${
                hoverable
                    ? 'hover:-translate-y-1 hover:border-kunyit-500/40 active:scale-[0.98] touch-manipulation'
                    : ''
            } ${className}`}
            {...rest}
        >
            {specular && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-kapas-300/30"
                />
            )}
            {children}
        </Component>
    );
};

export default GlassPanel;
