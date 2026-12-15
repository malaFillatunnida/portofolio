import type { FC, ReactNode } from 'react';

interface SectionHeadingProps {
    eyebrow?: string;
    eyebrowIcon?: ReactNode;
    title: string;
    accentWord?: string;
    subtitle?: string;
    align?: 'left' | 'center';
    as?: 'h1' | 'h2' | 'h3';
    action?: ReactNode;
    className?: string;
}

export const SectionHeading: FC<SectionHeadingProps> = ({
    title,
    accentWord,
    subtitle,
    align = 'left',
    as: HeadingTag = 'h2',
    action,
    className = '',
}) => {
    const isCentered = align === 'center';

    const renderTitle = () => {
        if (!accentWord) {
            return title;
        }

        const index = title.toLowerCase().indexOf(accentWord.toLowerCase());
        if (index === -1) {
            return (
                <>
                    {title} <span className="font-display font-bold text-kunyit-500 pr-1">{accentWord}</span>
                </>
            );
        }

        const before = title.slice(0, index);
        const match = title.slice(index, index + accentWord.length);
        const after = title.slice(index + accentWord.length);

        return (
            <>
                {before}
                <span className="font-display font-bold text-kunyit-500 pr-1">{match}</span>
                {after}
            </>
        );
    };

    return (
        <div
            className={`flex flex-col gap-5 ${
                isCentered
                    ? 'items-center text-center mx-auto max-w-3xl'
                    : 'md:flex-row md:items-end md:justify-between'
            } ${className}`}
        >
            <div className={isCentered ? 'flex flex-col items-center' : 'max-w-2xl'}>
                <HeadingTag className="font-display text-[clamp(2.15rem,4.4vw,3.9rem)] font-bold leading-[1.02] tracking-[-0.02em] text-kapas-100">
                    {renderTitle()}
                </HeadingTag>

                <div className="stitch-divider mt-5 w-24" aria-hidden="true" />

                {subtitle && (
                    <p
                        className={`mt-4 text-base sm:text-[17px] leading-[1.65] text-kapas-300 ${
                            isCentered ? 'max-w-xl' : 'max-w-xl'
                        }`}
                    >
                        {subtitle}
                    </p>
                )}
            </div>

            {action && !isCentered && <div className="shrink-0">{action}</div>}
            {action && isCentered && <div className="mt-2">{action}</div>}
        </div>
    );
};

export default SectionHeading;
