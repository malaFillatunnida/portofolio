export type Locale = 'en' | 'id';

export type LocalizedString = {
    en: string;
    id: string;
};

export type ProjectStatus = 'published' | 'concept' | 'in-progress';

export interface Project {
    id: string;
    slug: LocalizedString;
    title: LocalizedString;
    category: LocalizedString;
    summary: LocalizedString;
    description: LocalizedString;
    cover: string;
    gallery: string[];
    tags: string[];
    href?: string;
    repoHref?: string;
    status: ProjectStatus;
    featured: boolean;
    order: number;
    year: string;
    client?: string;
}

export type ArticleStatus = 'draft' | 'published';

export interface Article {
    id: string;
    slug: LocalizedString;
    title: LocalizedString;
    excerpt: LocalizedString;
    content: LocalizedString;
    cover: string;
    category: LocalizedString;
    tags: string[];
    status: ArticleStatus;
    publishedAt: string;
    readingTimeMinutes: number;
    author: 'Fills' | 'Saxs';
}

export interface Certificate {
    id: string;
    title: LocalizedString;
    issuer: string;
    issuedAt: string;
    expiresAt?: string;
    credentialId?: string;
    credentialUrl?: string;
    image: string;
    description?: LocalizedString;
    featured: boolean;
    order: number;
}

export interface Testimonial {
    id: string;
    quote: LocalizedString;
    name: string;
    role?: LocalizedString;
    company?: string;
    avatar?: string;
    rating?: number;
    verified?: boolean;
    consentGiven: boolean;
    status: 'draft' | 'published';
}

export interface SocialLink {
    label: string;
    href: string;
}

export interface TeamMember {
    id: 'fills' | 'saxs';
    name: 'Fills' | 'Saxs';
    role: LocalizedString;
    bio: LocalizedString;
    portrait: string;
    socials: SocialLink[];
    specialties: string[];
}

export interface SkillItem {
    name: string;
    icon?: string;
    showInHero?: boolean;
}

export interface SkillGroup {
    id: string;
    title: LocalizedString;
    description: LocalizedString;
    icon: string;
    skills: SkillItem[];
    order: number;
}

export type ContactMessageStatus = 'new' | 'read' | 'replied' | 'archived' | 'spam';

export interface ContactMessage {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    locale: Locale;
    status: ContactMessageStatus;
    internalNote?: string;
    createdAt: string;
}

export interface SiteStat {
    label: LocalizedString;
    value: string;
}

export interface SiteSettings {
    brandName: string;
    monogram: string;
    tagline: LocalizedString;
    heroEyebrow: LocalizedString;
    heroTitle: string;
    heroSubtitle: LocalizedString;
    heroPortrait: string;
    aboutEyebrow: LocalizedString;
    aboutTitle: LocalizedString;
    aboutBio: LocalizedString;
    email: string;
    phone: string;
    location: LocalizedString;
    workingHours: LocalizedString;
    availabilityStatus: boolean;
    availabilityLabel: LocalizedString;
    socials: SocialLink[];
    stats: SiteStat[];
    seoTitle: LocalizedString;
    seoDescription: LocalizedString;
}

export type ActivityAction = 'login' | 'create' | 'update' | 'publish' | 'delete';

export interface ActivityLog {
    id: string;
    actor: string;
    action: ActivityAction;
    entity: string;
    entityId: string;
    summary: string;
    timestamp: string;
}

export interface PortfolioState {
    projects: Project[];
    articles: Article[];
    certificates: Certificate[];
    testimonials: Testimonial[];
    team: TeamMember[];
    skillGroups: SkillGroup[];
    messages: ContactMessage[];
    settings: SiteSettings;
    activityLogs: ActivityLog[];
}

export interface ContactSubmissionPayload {
    name: string;
    email: string;
    subject?: string;
    message: string;
    honeypot?: string;
    locale: Locale;
}
