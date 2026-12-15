export type LocalizedValue = string | { en?: string; id?: string } | undefined | null;

export function pickLocale(value: LocalizedValue, locale: 'en' | 'id' = 'en'): string {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[locale] || value.en || value.id || '';
}

export function formatDateByLocale(dateStr: string | undefined, locale: 'en' | 'id' = 'en'): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(date);
}
