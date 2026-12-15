import React from 'react';

interface MarkdownRendererProps {
    content: string;
    className?: string;
}

function renderInline(text: string): React.ReactNode[] {
    const parts: React.ReactNode[] = [];
    // Match inline code, bold, italic, and links
    const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let key = 0;

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        const token = match[0];
        if (token.startsWith('`') && token.endsWith('`')) {
            parts.push(
                <code
                    key={key++}
                    className="rounded-md bg-kapas-100/[0.10] px-1.5 py-0.5 font-display text-[0.875em] text-kunyit-500 border border-kapas-300/30"
                >
                    {token.slice(1, -1)}
                </code>,
            );
        } else if (token.startsWith('**') && token.endsWith('**')) {
            parts.push(
                <strong key={key++} className="font-semibold text-kapas-100">
                    {token.slice(2, -2)}
                </strong>,
            );
        } else if (token.startsWith('*') && token.endsWith('*')) {
            parts.push(
                <em key={key++} className="italic text-kapas-100">
                    {token.slice(1, -1)}
                </em>,
            );
        } else if (token.startsWith('[')) {
            const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
            if (linkMatch) {
                const [, label, href] = linkMatch;
                const safeHref = /^(https?:\/\/|\/|#)/i.test(href) ? href : '#';
                parts.push(
                    <a
                        key={key++}
                        href={safeHref}
                        target={safeHref.startsWith('http') ? '_blank' : undefined}
                        rel={safeHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="text-kapas-300 underline decoration-kunyit-500/50 underline-offset-4 transition-colors hover:text-kunyit-500"
                    >
                        {label}
                    </a>,
                );
            }
        }
        lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }

    return parts;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
    if (!content) return null;

    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const blocks: React.ReactNode[] = [];
    let i = 0;
    let blockKey = 0;

    while (i < lines.length) {
        const line = lines[i];

        // Fenced code block
        if (line.trim().startsWith('```')) {
            const lang = line.trim().slice(3).trim() || 'code';
            const codeLines: string[] = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                codeLines.push(lines[i]);
                i++;
            }
            i++; // skip closing ```
            blocks.push(
                <div
                    key={blockKey++}
                    className="my-6 overflow-hidden rounded-2xl border border-kapas-300/30 bg-nila-700/90 shadow-lg"
                >
                    <div className="flex items-center justify-between border-b border-kapas-300/30 bg-kapas-100/[0.05] px-4 py-2 text-xs font-display uppercase tracking-wider text-kapas-300">
                        <span>{lang}</span>
                        <span className="flex gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                        </span>
                    </div>
                    <pre className="overflow-x-auto p-4 font-display text-sm leading-relaxed text-kapas-100">
                        <code>{codeLines.join('\n')}</code>
                    </pre>
                </div>,
            );
            continue;
        }

        // Blank line
        if (!line.trim()) {
            i++;
            continue;
        }

        // Headings
        const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line);
        if (headingMatch) {
            const level = headingMatch[1].length;
            const text = headingMatch[2];
            if (level === 1) {
                blocks.push(
                    <h1
                        key={blockKey++}
                        className="mt-8 mb-4 text-2xl sm:text-3xl font-bold tracking-tight text-kapas-100"
                    >
                        {renderInline(text)}
                    </h1>,
                );
            } else if (level === 2) {
                blocks.push(
                    <h2
                        key={blockKey++}
                        className="mt-8 mb-3 text-xl sm:text-2xl font-semibold tracking-tight text-kapas-100"
                    >
                        {renderInline(text)}
                    </h2>,
                );
            } else if (level === 3) {
                blocks.push(
                    <h3 key={blockKey++} className="mt-6 mb-2 text-lg sm:text-xl font-semibold text-kapas-100">
                        {renderInline(text)}
                    </h3>,
                );
            } else {
                blocks.push(
                    <h4
                        key={blockKey++}
                        className="mt-5 mb-2 text-base font-semibold uppercase tracking-wider text-kunyit-500"
                    >
                        {renderInline(text)}
                    </h4>,
                );
            }
            i++;
            continue;
        }

        // Blockquote
        if (line.trim().startsWith('>')) {
            const quoteLines: string[] = [];
            while (i < lines.length && lines[i].trim().startsWith('>')) {
                quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
                i++;
            }
            blocks.push(
                <blockquote
                    key={blockKey++}
                    className="my-5 rounded-r-2xl border-l-2 border-kunyit-500 bg-kapas-100/[0.05] px-5 py-3.5 text-kapas-100 italic"
                >
                    {renderInline(quoteLines.join(' '))}
                </blockquote>,
            );
            continue;
        }

        // Unordered list
        if (/^\s*[-*]\s+/.test(line)) {
            const items: string[] = [];
            while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
                i++;
            }
            blocks.push(
                <ul key={blockKey++} className="my-4 space-y-2 pl-5 text-kapas-300 list-disc marker:text-kunyit-500">
                    {items.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                            {renderInline(item)}
                        </li>
                    ))}
                </ul>,
            );
            continue;
        }

        // Ordered list
        if (/^\s*\d+\.\s+/.test(line)) {
            const items: string[] = [];
            while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
                i++;
            }
            blocks.push(
                <ol key={blockKey++} className="my-4 space-y-2 pl-5 text-kapas-300 list-decimal marker:text-kunyit-500">
                    {items.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                            {renderInline(item)}
                        </li>
                    ))}
                </ol>,
            );
            continue;
        }

        // Horizontal rule
        if (/^---+$/.test(line.trim())) {
            blocks.push(<hr key={blockKey++} className="my-8 border-kapas-300/30" />);
            i++;
            continue;
        }

        // Paragraph
        const paraLines: string[] = [];
        while (
            i < lines.length &&
            lines[i].trim() &&
            !lines[i].trim().startsWith('```') &&
            !/^(#{1,4})\s+/.test(lines[i]) &&
            !lines[i].trim().startsWith('>') &&
            !/^\s*[-*]\s+/.test(lines[i]) &&
            !/^\s*\d+\.\s+/.test(lines[i]) &&
            !/^---+$/.test(lines[i].trim())
        ) {
            paraLines.push(lines[i].trim());
            i++;
        }

        blocks.push(
            <p key={blockKey++} className="my-4 leading-[1.75] text-kapas-300">
                {renderInline(paraLines.join(' '))}
            </p>,
        );
    }

    return <div className={`space-y-1 ${className}`}>{blocks}</div>;
};
