import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getDictionary, type TranslationDictionary } from './i18n';
import { seedData } from './seed';
import type {
    ActivityAction,
    ActivityLog,
    Article,
    Certificate,
    ContactMessage,
    ContactMessageStatus,
    ContactSubmissionPayload,
    Locale,
    PortfolioState,
    Project,
    SiteSettings,
    SkillGroup,
    TeamMember,
    Testimonial,
} from './types';

const STORAGE_KEY = 'fillscode_portfolio_v1';
const LOCALE_STORAGE_KEY = 'fillscode_locale';
const ADMIN_TOKEN_KEY = 'fc_admin_token';

export function getAdminToken(): string {
    if (typeof window === 'undefined') return '';
    try {
        return (window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || '').trim();
    } catch {
        // Ignore storage read errors
    }
    return '';
}

function readStoredLocale(): Locale {
    if (typeof window === 'undefined') return 'en';
    try {
        const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
        if (saved === 'en' || saved === 'id') return saved;
    } catch {
        // Ignore storage read errors
    }
    return 'en';
}

function readStoredState(): PortfolioState {
    if (typeof window === 'undefined') return seedData;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return seedData;
        const parsed = JSON.parse(raw) as Partial<PortfolioState>;
        return {
            projects: parsed.projects ?? seedData.projects,
            articles: parsed.articles ?? seedData.articles,
            certificates: parsed.certificates ?? seedData.certificates,
            testimonials: parsed.testimonials ?? seedData.testimonials,
            team: parsed.team ?? seedData.team,
            skillGroups: parsed.skillGroups ?? seedData.skillGroups,
            messages: parsed.messages ?? seedData.messages,
            settings: parsed.settings ? { ...seedData.settings, ...parsed.settings } : seedData.settings,
            activityLogs: parsed.activityLogs ?? seedData.activityLogs,
        };
    } catch {
        return seedData;
    }
}

function writeStoredState(state: PortfolioState): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Ignore quota/privacy mode errors
    }
}

function createId(prefix: string): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
    }
    return `${prefix}-${Date.now().toString(36)}`;
}

function createActivityEntry(
    action: ActivityAction,
    entity: string,
    entityId: string,
    summary: string,
    actor = 'Admin',
): ActivityLog {
    return {
        id: createId('log'),
        actor,
        action,
        entity,
        entityId,
        summary,
        timestamp: new Date().toISOString(),
    };
}

export interface PortfolioContextValue {
    state: PortfolioState;
    data: PortfolioState;
    locale: Locale;
    dict: TranslationDictionary;
    isLoading: boolean;
    apiConnected: boolean;
    setLocale: (locale: Locale) => void;
    toggleLocale: () => void;
    // Projects CRUD
    addProject: (project: Omit<Project, 'id'>) => Project;
    updateProject: (id: string, patch: Partial<Project>) => void;
    deleteProject: (id: string) => void;
    // Articles CRUD
    addArticle: (article: Omit<Article, 'id'>) => Article;
    updateArticle: (id: string, patch: Partial<Article>) => void;
    deleteArticle: (id: string) => void;
    // Certificates CRUD
    addCertificate: (certificate: Omit<Certificate, 'id'>) => Certificate;
    updateCertificate: (id: string, patch: Partial<Certificate>) => void;
    deleteCertificate: (id: string) => void;
    // Testimonials CRUD
    addTestimonial: (testimonial: Omit<Testimonial, 'id'>) => Testimonial;
    updateTestimonial: (id: string, patch: Partial<Testimonial>) => void;
    deleteTestimonial: (id: string) => void;
    // Team
    updateTeamMember: (id: TeamMember['id'], patch: Partial<TeamMember>) => void;
    // Skill Groups CRUD
    addSkillGroup: (group: Omit<SkillGroup, 'id'>) => SkillGroup;
    updateSkillGroup: (id: string, patch: Partial<SkillGroup>) => void;
    deleteSkillGroup: (id: string) => void;
    // Settings
    updateSettings: (patch: Partial<SiteSettings>) => void;
    // Messages
    fetchAdminMessages: () => Promise<void>;
    submitContact: (payload: ContactSubmissionPayload) => Promise<{ ok: boolean; viaApi: boolean; error?: string }>;
    updateMessageStatus: (id: string, status: ContactMessageStatus) => void;
    updateMessageNote: (id: string, internalNote: string) => void;
    deleteMessage: (id: string) => void;
    // Reset
    resetToSeed: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<PortfolioState>(() => readStoredState());
    const [locale, setLocaleState] = useState<Locale>(() => readStoredLocale());
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [apiConnected, setApiConnected] = useState<boolean>(false);

    // Sync <html lang="..."> with active locale
    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = locale;
        }
        try {
            window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
        } catch {
            // Ignore storage errors
        }
    }, [locale]);

    // Attempt to load live content from /api/content; fall back cleanly to localStorage + seed
    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3000);

        async function loadContent() {
            try {
                const res = await fetch('/api/content', {
                    method: 'GET',
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });

                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }

                const data = (await res.json()) as Partial<PortfolioState>;
                if (!cancelled && data && typeof data === 'object') {
                    setApiConnected(true);
                    setState((prev) => {
                        const merged: PortfolioState = {
                            projects: Array.isArray(data.projects) ? data.projects : prev.projects,
                            articles: Array.isArray(data.articles) ? data.articles : prev.articles,
                            certificates: Array.isArray(data.certificates) ? data.certificates : prev.certificates,
                            testimonials: Array.isArray(data.testimonials) ? data.testimonials : prev.testimonials,
                            team: Array.isArray(data.team) ? data.team : prev.team,
                            skillGroups: Array.isArray(data.skillGroups) ? data.skillGroups : prev.skillGroups,
                            messages: Array.isArray(data.messages) ? data.messages : prev.messages,
                            settings:
                                data.settings && typeof data.settings === 'object'
                                    ? { ...prev.settings, ...data.settings }
                                    : prev.settings,
                            activityLogs: Array.isArray(data.activityLogs) ? data.activityLogs : prev.activityLogs,
                        };
                        writeStoredState(merged);
                        return merged;
                    });
                }
            } catch {
                // Fallback already initialized from localStorage + seedData
                if (!cancelled) {
                    setApiConnected(false);
                }
            } finally {
                window.clearTimeout(timer);
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        void loadContent();

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            controller.abort();
        };
    }, []);

    const syncTimerRef = useRef<number | null>(null);

    const syncContentToApi = useCallback(async (nextState: PortfolioState) => {
        const token = getAdminToken();
        if (!token || typeof window === 'undefined') return;

        const { messages: _messages, ...publicSnapshot } = nextState;
        try {
            const res = await fetch('/api/admin/content', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Admin-Token': token,
                },
                body: JSON.stringify(publicSnapshot),
            });
            if (res.ok) {
                setApiConnected(true);
            }
        } catch {
            // Graceful offline/preview fallback: localStorage state is already persisted
        }
    }, []);

    const scheduleContentSync = useCallback(
        (nextState: PortfolioState) => {
            if (typeof window === 'undefined' || !getAdminToken()) return;
            if (syncTimerRef.current !== null) {
                window.clearTimeout(syncTimerRef.current);
            }
            syncTimerRef.current = window.setTimeout(() => {
                syncTimerRef.current = null;
                void syncContentToApi(nextState);
            }, 350);
        },
        [syncContentToApi],
    );

    useEffect(() => {
        return () => {
            if (syncTimerRef.current !== null && typeof window !== 'undefined') {
                window.clearTimeout(syncTimerRef.current);
            }
        };
    }, []);

    const commitState = useCallback((updater: (prev: PortfolioState) => PortfolioState) => {
        setState((prev) => {
            const next = updater(prev);
            writeStoredState(next);
            return next;
        });
    }, []);

    const commitContentState = useCallback(
        (updater: (prev: PortfolioState) => PortfolioState) => {
            setState((prev) => {
                const next = updater(prev);
                writeStoredState(next);
                scheduleContentSync(next);
                return next;
            });
        },
        [scheduleContentSync],
    );

    const setLocale = useCallback((nextLocale: Locale) => {
        setLocaleState(nextLocale);
    }, []);

    const toggleLocale = useCallback(() => {
        setLocaleState((prev) => (prev === 'en' ? 'id' : 'en'));
    }, []);

    // Projects CRUD
    const addProject = useCallback(
        (project: Omit<Project, 'id'>): Project => {
            const created: Project = { ...project, id: createId('proj') };
            commitContentState((prev) => ({
                ...prev,
                projects: [...prev.projects, created],
                activityLogs: [
                    createActivityEntry('create', 'Project', created.id, `Created project ${created.title.en}`),
                    ...prev.activityLogs,
                ],
            }));
            return created;
        },
        [commitContentState],
    );

    const updateProject = useCallback(
        (id: string, patch: Partial<Project>) => {
            commitContentState((prev) => ({
                ...prev,
                projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
                activityLogs: [
                    createActivityEntry('update', 'Project', id, `Updated project ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    const deleteProject = useCallback(
        (id: string) => {
            commitContentState((prev) => ({
                ...prev,
                projects: prev.projects.filter((item) => item.id !== id),
                activityLogs: [
                    createActivityEntry('delete', 'Project', id, `Deleted project ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    // Articles CRUD
    const addArticle = useCallback(
        (article: Omit<Article, 'id'>): Article => {
            const created: Article = { ...article, id: createId('art') };
            commitContentState((prev) => ({
                ...prev,
                articles: [created, ...prev.articles],
                activityLogs: [
                    createActivityEntry('create', 'Article', created.id, `Created article ${created.title.en}`),
                    ...prev.activityLogs,
                ],
            }));
            return created;
        },
        [commitContentState],
    );

    const updateArticle = useCallback(
        (id: string, patch: Partial<Article>) => {
            commitContentState((prev) => ({
                ...prev,
                articles: prev.articles.map((item) => (item.id === id ? { ...item, ...patch } : item)),
                activityLogs: [
                    createActivityEntry('update', 'Article', id, `Updated article ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    const deleteArticle = useCallback(
        (id: string) => {
            commitContentState((prev) => ({
                ...prev,
                articles: prev.articles.filter((item) => item.id !== id),
                activityLogs: [
                    createActivityEntry('delete', 'Article', id, `Deleted article ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    // Certificates CRUD
    const addCertificate = useCallback(
        (certificate: Omit<Certificate, 'id'>): Certificate => {
            const created: Certificate = { ...certificate, id: createId('cert') };
            commitContentState((prev) => ({
                ...prev,
                certificates: [...prev.certificates, created],
                activityLogs: [
                    createActivityEntry('create', 'Certificate', created.id, `Added certificate ${created.title.en}`),
                    ...prev.activityLogs,
                ],
            }));
            return created;
        },
        [commitContentState],
    );

    const updateCertificate = useCallback(
        (id: string, patch: Partial<Certificate>) => {
            commitContentState((prev) => ({
                ...prev,
                certificates: prev.certificates.map((item) => (item.id === id ? { ...item, ...patch } : item)),
                activityLogs: [
                    createActivityEntry('update', 'Certificate', id, `Updated certificate ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    const deleteCertificate = useCallback(
        (id: string) => {
            commitContentState((prev) => ({
                ...prev,
                certificates: prev.certificates.filter((item) => item.id !== id),
                activityLogs: [
                    createActivityEntry('delete', 'Certificate', id, `Deleted certificate ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    // Testimonials CRUD
    const addTestimonial = useCallback(
        (testimonial: Omit<Testimonial, 'id'>): Testimonial => {
            const created: Testimonial = { ...testimonial, id: createId('test') };
            commitContentState((prev) => ({
                ...prev,
                testimonials: [...prev.testimonials, created],
                activityLogs: [
                    createActivityEntry('create', 'Testimonial', created.id, `Added testimonial from ${created.name}`),
                    ...prev.activityLogs,
                ],
            }));
            return created;
        },
        [commitContentState],
    );

    const updateTestimonial = useCallback(
        (id: string, patch: Partial<Testimonial>) => {
            commitContentState((prev) => ({
                ...prev,
                testimonials: prev.testimonials.map((item) => (item.id === id ? { ...item, ...patch } : item)),
                activityLogs: [
                    createActivityEntry('update', 'Testimonial', id, `Updated testimonial ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    const deleteTestimonial = useCallback(
        (id: string) => {
            commitContentState((prev) => ({
                ...prev,
                testimonials: prev.testimonials.filter((item) => item.id !== id),
                activityLogs: [
                    createActivityEntry('delete', 'Testimonial', id, `Deleted testimonial ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    // Team
    const updateTeamMember = useCallback(
        (id: TeamMember['id'], patch: Partial<TeamMember>) => {
            commitContentState((prev) => ({
                ...prev,
                team: prev.team.map((member) => (member.id === id ? { ...member, ...patch } : member)),
                activityLogs: [
                    createActivityEntry('update', 'TeamMember', id, `Updated profile for ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    // Skill Groups CRUD
    const addSkillGroup = useCallback(
        (group: Omit<SkillGroup, 'id'>): SkillGroup => {
            const created: SkillGroup = { ...group, id: createId('sg') };
            commitContentState((prev) => ({
                ...prev,
                skillGroups: [...prev.skillGroups, created],
                activityLogs: [
                    createActivityEntry('create', 'SkillGroup', created.id, `Added skill group ${created.title.en}`),
                    ...prev.activityLogs,
                ],
            }));
            return created;
        },
        [commitContentState],
    );

    const updateSkillGroup = useCallback(
        (id: string, patch: Partial<SkillGroup>) => {
            commitContentState((prev) => ({
                ...prev,
                skillGroups: prev.skillGroups.map((group) => (group.id === id ? { ...group, ...patch } : group)),
                activityLogs: [
                    createActivityEntry('update', 'SkillGroup', id, `Updated skill group ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    const deleteSkillGroup = useCallback(
        (id: string) => {
            commitContentState((prev) => ({
                ...prev,
                skillGroups: prev.skillGroups.filter((group) => group.id !== id),
                activityLogs: [
                    createActivityEntry('delete', 'SkillGroup', id, `Deleted skill group ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    // Settings
    const updateSettings = useCallback(
        (patch: Partial<SiteSettings>) => {
            commitContentState((prev) => ({
                ...prev,
                settings: { ...prev.settings, ...patch },
                activityLogs: [
                    createActivityEntry('update', 'SiteSettings', 'settings', 'Updated site settings'),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitContentState],
    );

    // Contact submission with API + localStorage fallback
    const submitContact = useCallback(
        async (payload: ContactSubmissionPayload): Promise<{ ok: boolean; viaApi: boolean; error?: string }> => {
            // Honeypot silent drop per PRD
            if (payload.honeypot && payload.honeypot.trim().length > 0) {
                return { ok: true, viaApi: false };
            }

            const newMessage: ContactMessage = {
                id: createId('msg'),
                name: payload.name.trim(),
                email: payload.email.trim(),
                subject: payload.subject?.trim() || 'General Inquiry',
                message: payload.message.trim(),
                locale: payload.locale,
                status: 'new',
                createdAt: new Date().toISOString(),
            };

            let viaApi = false;
            try {
                const res = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify({
                        name: payload.name.trim(),
                        email: payload.email.trim(),
                        subject: payload.subject?.trim() || '',
                        message: payload.message.trim(),
                        honeypot: payload.honeypot ?? '',
                        locale: payload.locale,
                    }),
                });

                if (res.ok) {
                    viaApi = true;
                    const body = (await res.json().catch(() => null)) as { id?: string } | null;
                    if (body?.id) {
                        newMessage.id = body.id;
                    }
                } else if (res.status >= 400 && res.status < 500) {
                    const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
                    return {
                        ok: false,
                        viaApi: true,
                        error: errBody?.error,
                    };
                }
            } catch {
                viaApi = false;
            }

            commitState((prev) => ({
                ...prev,
                messages: [newMessage, ...prev.messages],
                activityLogs: [
                    createActivityEntry(
                        'create',
                        'ContactMessage',
                        newMessage.id,
                        `Received message from ${newMessage.name}`,
                        'Visitor',
                    ),
                    ...prev.activityLogs,
                ],
            }));

            return { ok: true, viaApi };
        },
        [commitState],
    );

    const fetchAdminMessages = useCallback(async () => {
        const token = getAdminToken();
        if (!token) return;
        try {
            const res = await fetch('/api/admin/messages', {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'X-Admin-Token': token,
                },
            });
            if (!res.ok) return;
            const body = (await res.json().catch(() => null)) as {
                messages?: Array<Record<string, unknown>>;
            } | null;
            if (body && Array.isArray(body.messages)) {
                const normalized: ContactMessage[] = body.messages.map((m) => ({
                    id: String(m.id ?? ''),
                    name: String(m.name ?? ''),
                    email: String(m.email ?? ''),
                    subject: m.subject ? String(m.subject) : 'General Inquiry',
                    message: String(m.message ?? ''),
                    locale: m.locale === 'id' ? 'id' : 'en',
                    status: (m.status as ContactMessageStatus) || 'new',
                    internalNote: typeof m.internalNote === 'string' ? m.internalNote : undefined,
                    createdAt: m.createdAt ? String(m.createdAt) : new Date().toISOString(),
                }));
                setApiConnected(true);
                commitState((prev) => ({
                    ...prev,
                    messages: normalized,
                }));
            }
        } catch {
            // Graceful offline/preview fallback
        }
    }, [commitState]);

    const updateMessageStatus = useCallback(
        (id: string, status: ContactMessageStatus) => {
            commitState((prev) => ({
                ...prev,
                messages: prev.messages.map((msg) => (msg.id === id ? { ...msg, status } : msg)),
                activityLogs: [
                    createActivityEntry('update', 'ContactMessage', id, `Marked message ${id} as ${status}`),
                    ...prev.activityLogs,
                ],
            }));

            const token = getAdminToken();
            if (token) {
                void fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-Admin-Token': token,
                    },
                    body: JSON.stringify({ status }),
                }).catch(() => {
                    // Graceful offline/preview fallback
                });
            }
        },
        [commitState],
    );

    const updateMessageNote = useCallback(
        (id: string, internalNote: string) => {
            commitState((prev) => ({
                ...prev,
                messages: prev.messages.map((msg) => (msg.id === id ? { ...msg, internalNote } : msg)),
            }));

            const token = getAdminToken();
            if (token) {
                void fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-Admin-Token': token,
                    },
                    body: JSON.stringify({ internalNote }),
                }).catch(() => {
                    // Graceful offline/preview fallback
                });
            }
        },
        [commitState],
    );

    const deleteMessage = useCallback(
        (id: string) => {
            commitState((prev) => ({
                ...prev,
                messages: prev.messages.filter((msg) => msg.id !== id),
                activityLogs: [
                    createActivityEntry('delete', 'ContactMessage', id, `Deleted message ${id}`),
                    ...prev.activityLogs,
                ],
            }));
        },
        [commitState],
    );

    const resetToSeed = useCallback(() => {
        writeStoredState(seedData);
        setState(seedData);
        scheduleContentSync(seedData);
    }, [scheduleContentSync]);

    const dict = useMemo(() => getDictionary(locale), [locale]);

    const value = useMemo<PortfolioContextValue>(
        () => ({
            state,
            data: state,
            locale,
            dict,
            isLoading,
            apiConnected,
            setLocale,
            toggleLocale,
            addProject,
            updateProject,
            deleteProject,
            addArticle,
            updateArticle,
            deleteArticle,
            addCertificate,
            updateCertificate,
            deleteCertificate,
            addTestimonial,
            updateTestimonial,
            deleteTestimonial,
            updateTeamMember,
            addSkillGroup,
            updateSkillGroup,
            deleteSkillGroup,
            updateSettings,
            fetchAdminMessages,
            submitContact,
            updateMessageStatus,
            updateMessageNote,
            deleteMessage,
            resetToSeed,
        }),
        [
            state,
            locale,
            dict,
            isLoading,
            apiConnected,
            setLocale,
            toggleLocale,
            addProject,
            updateProject,
            deleteProject,
            addArticle,
            updateArticle,
            deleteArticle,
            addCertificate,
            updateCertificate,
            deleteCertificate,
            addTestimonial,
            updateTestimonial,
            deleteTestimonial,
            updateTeamMember,
            addSkillGroup,
            updateSkillGroup,
            deleteSkillGroup,
            updateSettings,
            fetchAdminMessages,
            submitContact,
            updateMessageStatus,
            updateMessageNote,
            deleteMessage,
            resetToSeed,
        ],
    );

    return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolioStore(): PortfolioContextValue {
    const ctx = useContext(PortfolioContext);
    if (!ctx) {
        throw new Error('usePortfolioStore must be used within a PortfolioProvider');
    }
    return ctx;
}
