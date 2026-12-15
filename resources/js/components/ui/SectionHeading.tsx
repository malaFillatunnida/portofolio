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
  eyebrow,
  eyebrowIcon,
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
          {title}{' '}
          <span
            className="italic font-normal bg-gradient-to-r from-[#8A75FF] via-[#668BFF] to-[#9BC8FF] bg-clip-text text-transparent pr-1"
            style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
          >
            {accentWord}
          </span>
        </>
      );
    }

    const before = title.slice(0, index);
    const match = title.slice(index, index + accentWord.length);
    const after = title.slice(index + accentWord.length);

    return (
      <>
        {before}
        <span
          className="italic font-normal bg-gradient-to-r from-[#8A75FF] via-[#668BFF] to-[#9BC8FF] bg-clip-text text-transparent pr-1"
          style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
        >
          {match}
        </span>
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
        {eyebrow && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[rgba(235,239,255,0.14)] bg-[rgba(20,22,31,0.68)] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#A99BFF] backdrop-blur-md">
            {eyebrowIcon ?? (
              <span className="h-1.5 w-1.5 rounded-full bg-[#8975FF] shadow-[0_0_8px_#8975FF]" />
            )}
            <span>{eyebrow}</span>
          </div>
        )}

        <HeadingTag className="text-[clamp(2.15rem,4.4vw,3.9rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[#F4F5FA]">
          {renderTitle()}
        </HeadingTag>

        {subtitle && (
          <p
            className={`mt-4 text-base sm:text-[17px] leading-[1.65] text-[#A5A9B7] ${
              isCentered ? 'max-w-xl' : 'max-w-xl'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {action && !isCentered && (
        <div className="shrink-0">{action}</div>
      )}
      {action && isCentered && (
        <div className="mt-2">{action}</div>
      )}
    </div>
  );
};

export default SectionHeading;
