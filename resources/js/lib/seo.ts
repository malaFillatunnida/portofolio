import type { Locale } from '../data/types';

interface DocumentMetaOptions {
    title: string;
    description?: string;
}

export function setDocumentMeta({ title, description }: DocumentMetaOptions): void {
    if (typeof document === 'undefined') return;

    if (title) {
        document.title = title;
    }

    if (description) {
        let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'description';
            document.head.appendChild(meta);
        }
        meta.content = description;
    }
}

export function resolveRouteLocale(routeLocale?: string, forcedLocale?: Locale): Locale | undefined {
    if (forcedLocale === 'en' || forcedLocale === 'id') {
        return forcedLocale;
    }
    if (routeLocale === 'en' || routeLocale === 'id') {
        return routeLocale;
    }
    return undefined;
}
