import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { Mail, MapPin, Clock, Send, CheckCircle2, AlertCircle, Loader2, ArrowUpRight, Globe } from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { usePinnedSection } from '../../motion/usePinnedSection';
import { pickLocale } from '../../lib/localize';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

interface FormErrors {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
}

export const ContactSection: React.FC = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const { data, locale, submitContact } = usePortfolioStore();
    const settings = data.settings;
    usePinnedSection(sectionRef, { end: '+=55%' });

    // Section-level motion: SplitText heading reveal + entrance for the
    // non-pin contact cards grid and socials/availability row.
    useGSAP(
        () => {
            const section = sectionRef.current;
            if (!section) return;
            const prefersReducedMotion =
                typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            const revealItems = gsap.utils.toArray<HTMLElement>('.reveal-item', section);

            if (prefersReducedMotion) {
                gsap.set(revealItems, { opacity: 1, y: 0 });
                return;
            }

            const heading = section.querySelector<HTMLElement>('#contact-heading');
            let split: SplitText | null = null;
            if (heading) {
                split = new SplitText(heading, { type: 'words' });
                gsap.from(split.words, {
                    yPercent: 100,
                    opacity: 0,
                    stagger: 0.04,
                    ease: 'power3.out',
                    duration: 0.7,
                    scrollTrigger: { trigger: heading, start: 'top 80%', once: true },
                });
            }

            if (revealItems.length > 0) {
                gsap.from(revealItems, {
                    opacity: 0,
                    y: 22,
                    stagger: 0.05,
                    ease: 'power3.out',
                    duration: 0.6,
                    scrollTrigger: { trigger: section, start: 'top 80%', once: true },
                });
            }

            return () => {
                split?.revert();
            };
        },
        { scope: sectionRef },
    );

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [honeypot, setHoneypot] = useState('');

    const [errors, setErrors] = useState<FormErrors>({});
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [serverError, setServerError] = useState('');

    const copy =
        locale === 'id'
            ? {
                  eyebrow: 'Hubungi Kami',
                  headingStart: 'Hubungi Saya. ',
                  headingAccent: 'Mari Diskusi!',
                  subcopy: 'Punya ide proyek, kolaborasi, atau sekadar ingin menyapa? Kirimkan pesan Anda di sini.',
                  emailLabel: 'Email',
                  phoneLabel: 'Telepon / WhatsApp',
                  locationLabel: 'Lokasi',
                  hoursLabel: 'Jam Kerja',
                  followMe: 'Ikuti Kami',
                  available: 'Tersedia untuk proyek baru',
                  unavailable: 'Saat ini sedang penuh',
                  formTitle: 'Kirim Pesan',
                  formSubtitle: 'Kami biasanya membalas dalam 1×24 jam pada hari kerja.',
                  nameLabel: 'Nama',
                  namePlaceholder: 'Nama lengkap Anda',
                  emailFieldLabel: 'Email',
                  emailPlaceholder: 'nama@perusahaan.com',
                  subjectLabel: 'Subjek',
                  subjectPlaceholder: 'Proyek web, desain UI, atau kolaborasi',
                  messageLabel: 'Pesan',
                  messagePlaceholder: 'Ceritakan kebutuhan atau ide proyek Anda...',
                  submitBtn: 'Kirim Pesan',
                  submittingBtn: 'Mengirim...',
                  successTitle: 'Pesan Terkirim!',
                  successDesc: 'Terima kasih telah menghubungi Fills Code. Pesan Anda sudah kami terima.',
                  sendAnother: 'Kirim pesan lain',
                  errName: 'Nama wajib diisi (2–100 karakter).',
                  errEmail: 'Masukkan alamat email yang valid.',
                  errSubject: 'Subjek maksimal 150 karakter.',
                  errMessage: 'Pesan wajib diisi (10–2.000 karakter).',
                  errGeneric: 'Gagal mengirim pesan. Silakan coba lagi beberapa saat.',
              }
            : {
                  eyebrow: 'Get In Touch',
                  headingStart: 'Contact Me. ',
                  headingAccent: "Let's Talk!",
                  subcopy:
                      "Have a project in mind, a collaboration idea, or just want to say hello? I'd love to hear from you.",
                  emailLabel: 'Email',
                  phoneLabel: 'Phone / WhatsApp',
                  locationLabel: 'Location',
                  hoursLabel: 'Working Hours',
                  followMe: 'Follow Me',
                  available: 'Available for new projects',
                  unavailable: 'Currently booked for projects',
                  formTitle: 'Send a Message',
                  formSubtitle: 'We typically respond within 24 hours on business days.',
                  nameLabel: 'Name',
                  namePlaceholder: 'Your full name',
                  emailFieldLabel: 'Email',
                  emailPlaceholder: 'you@company.com',
                  subjectLabel: 'Subject',
                  subjectPlaceholder: 'Web project, UI design, or collaboration',
                  messageLabel: 'Message',
                  messagePlaceholder: 'Tell us about your project goals, timeline, or idea...',
                  submitBtn: 'Send Message',
                  submittingBtn: 'Sending...',
                  successTitle: 'Message Sent!',
                  successDesc: 'Thank you for reaching out to Fills Code. We have received your message.',
                  sendAnother: 'Send another message',
                  errName: 'Name is required (2–100 characters).',
                  errEmail: 'Please enter a valid email address.',
                  errSubject: 'Subject must be 150 characters or fewer.',
                  errMessage: 'Message is required (10–2,000 characters).',
                  errGeneric: 'Failed to send message. Please try again shortly.',
              };

    const validate = (): FormErrors => {
        const nextErrors: FormErrors = {};
        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        const trimmedSubject = subject.trim();
        const trimmedMessage = message.trim();

        if (trimmedName.length < 2 || trimmedName.length > 100) {
            nextErrors.name = copy.errName;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            nextErrors.email = copy.errEmail;
        }
        if (trimmedSubject.length > 150) {
            nextErrors.subject = copy.errSubject;
        }
        if (trimmedMessage.length < 10 || trimmedMessage.length > 2000) {
            nextErrors.message = copy.errMessage;
        }
        return nextErrors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setServerError('');

        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});
        setStatus('submitting');

        try {
            const result = await submitContact({
                name: name.trim(),
                email: email.trim(),
                subject: subject.trim(),
                message: message.trim(),
                honeypot,
                locale,
            });

            if (!result.ok) {
                throw new Error(result.error || copy.errGeneric);
            }

            setStatus('success');
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');
            setHoneypot('');

            // Respect reduced motion before firing confetti
            const prefersReduced =
                typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!prefersReduced) {
                confetti({
                    particleCount: 55,
                    spread: 65,
                    origin: { y: 0.72 },
                    colors: ['#8975FF', '#668BFF', '#8ACBFF', '#55D6A3'],
                });
            }
        } catch (err) {
            setStatus('error');
            setServerError(err instanceof Error ? err.message : copy.errGeneric);
        }
    };

    const resolvedEmail =
        !settings.email || settings.email === 'hello@fillscode.dev' || settings.email === 'hello@fillscode.tech'
            ? 'admin@fillscode.tech'
            : settings.email;

    const officialSocials = (() => {
        const fallback = [
            { label: 'Instagram @fills_code', href: 'https://instagram.com/fills_code' },
            { label: 'Facebook fillscode', href: 'https://facebook.com/fillscode' },
            { label: 'fillscode.tech', href: 'https://fillscode.tech' },
            { label: 'GitHub', href: 'https://github.com/malaFillatunnida' },
        ];
        const filtered = (settings.socials ?? []).filter((s) => {
            const href = (s.href || '').toLowerCase();
            return Boolean(href) && !href.startsWith('tel:') && !href.includes('wa.me') && !href.includes('whatsapp');
        });
        return filtered.length > 0 ? filtered : fallback;
    })();

    const contactCards = [
        resolvedEmail
            ? {
                  key: 'email',
                  icon: <Mail className="h-5 w-5 text-[#A99BFF]" />,
                  label: copy.emailLabel,
                  value: resolvedEmail,
                  href: `mailto:${resolvedEmail}`,
              }
            : null,
        pickLocale(settings.location, locale)
            ? {
                  key: 'location',
                  icon: <MapPin className="h-5 w-5 text-[#8ACBFF]" />,
                  label: copy.locationLabel,
                  value: pickLocale(settings.location, locale),
                  href: undefined,
              }
            : null,
        pickLocale(settings.workingHours, locale)
            ? {
                  key: 'hours',
                  icon: <Clock className="h-5 w-5 text-[#A99BFF]" />,
                  label: copy.hoursLabel,
                  value: pickLocale(settings.workingHours, locale),
                  href: undefined,
              }
            : null,
    ].filter(Boolean) as {
        key: string;
        icon: React.ReactNode;
        label: string;
        value: string;
        href?: string;
    }[];

    const availabilityText =
        pickLocale(settings.availabilityLabel, locale) ||
        (settings.availabilityStatus ? copy.available : copy.unavailable);

    return (
        <section
            id="contact"
            ref={sectionRef}
            aria-labelledby="contact-heading"
            className="relative py-20 sm:py-24 lg:py-28 scroll-mt-24 overflow-hidden"
        >
            {/* Ambient violet-blue glow */}
            <div
                className="pointer-events-none absolute left-0 bottom-0 h-[420px] w-[520px] rounded-full opacity-20 blur-[140px]"
                style={{
                    background: 'radial-gradient(circle, rgba(137, 117, 255, 0.35), transparent 70%)',
                }}
                aria-hidden="true"
            />

            <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-start">
                    {/* Left Column: Info + Contact Cards + Socials */}
                    <div className="pin-header lg:col-span-5 space-y-8">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#A99BFF] mb-5">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#8975FF]" />
                                {copy.eyebrow}
                            </div>

                            <h2
                                id="contact-heading"
                                className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-[-0.03em] leading-[1.05] text-[#F4F5FA]"
                            >
                                {copy.headingStart}
                                <span className="italic font-serif font-normal text-gradient">
                                    {copy.headingAccent}
                                </span>
                            </h2>

                            <p className="mt-4 text-base sm:text-lg text-[#A5A9B7] leading-relaxed">{copy.subcopy}</p>
                        </div>

                        {/* 2x2 Glass Contact Cards */}
                        {contactCards.length > 0 && (
                            <div className="reveal-item grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {contactCards.map((card) => {
                                    const content = (
                                        <div className="h-full rounded-[20px] glass-panel glass-panel-hover p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#8975FF]/40 active:scale-[0.98] touch-manipulation">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] border border-white/10 mb-3.5">
                                                {card.icon}
                                            </div>
                                            <div className="text-xs uppercase tracking-[0.12em] text-[#9CA3AF]">
                                                {card.label}
                                            </div>
                                            <div className="mt-1 text-sm font-medium text-[#F4F5FA] break-words">
                                                {card.value}
                                            </div>
                                        </div>
                                    );

                                    return card.href ? (
                                        <a
                                            key={card.key}
                                            href={card.href}
                                            className="block rounded-[20px] focus-visible:outline-2 focus-visible:outline-[#8975FF] focus-visible:outline-offset-2"
                                        >
                                            {content}
                                        </a>
                                    ) : (
                                        <div key={card.key}>{content}</div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Follow Me Socials + Availability Pulse */}
                        <div className="reveal-item flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-[22px] border border-white/10 bg-white/[0.02] p-5">
                            <div>
                                <div className="text-xs uppercase tracking-[0.12em] text-[#9CA3AF] mb-2.5">
                                    {copy.followMe}
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <a
                                        href={`mailto:${resolvedEmail}`}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#A1A8B8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8975FF]/50 hover:text-[#F4F5FA] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation"
                                    >
                                        <Mail className="h-3.5 w-3.5 text-[#A99BFF]" />
                                        <span>Gmail ({resolvedEmail})</span>
                                        <ArrowUpRight className="h-3 w-3 opacity-60" />
                                    </a>
                                    {officialSocials.map((soc) => (
                                        <a
                                            key={soc.label}
                                            href={soc.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#A1A8B8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8975FF]/50 hover:text-[#F4F5FA] hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation"
                                        >
                                            <Globe className="h-3.5 w-3.5 text-[#8975FF]" />
                                            <span>{soc.label}</span>
                                            <ArrowUpRight className="h-3 w-3 opacity-60" />
                                        </a>
                                    ))}
                                </div>
                            </div>

                            <div className="inline-flex items-center gap-2.5 self-start sm:self-center rounded-full border border-[#55D6A3]/30 bg-[#55D6A3]/10 px-4 py-2 text-xs font-medium text-[#55D6A3] shrink-0">
                                <span className="relative flex h-2.5 w-2.5">
                                    {settings.availabilityStatus && (
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#55D6A3] opacity-75" />
                                    )}
                                    <span
                                        className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                                            settings.availabilityStatus ? 'bg-[#55D6A3]' : 'bg-[#9CA3AF]'
                                        }`}
                                    />
                                </span>
                                <span>{availabilityText}</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Glass Form Panel */}
                    <div className="pin-card lg:col-span-7">
                        <div className="relative rounded-[30px] glass-panel p-6 sm:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.45)] border border-white/15">
                            <div
                                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                aria-hidden="true"
                            />

                            <div className="mb-7">
                                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F5FA]">
                                    {copy.formTitle}
                                </h3>
                                <p className="mt-1.5 text-sm text-[#A5A9B7]">{copy.formSubtitle}</p>
                            </div>

                            <AnimatePresence mode="wait">
                                {status === 'success' ? (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.96 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="rounded-2xl border border-[#55D6A3]/30 bg-[#55D6A3]/10 p-8 text-center"
                                    >
                                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#55D6A3]/20 text-[#55D6A3]">
                                            <CheckCircle2 className="h-8 w-8" />
                                        </div>
                                        <h4 className="text-xl font-bold text-[#F4F5FA]">{copy.successTitle}</h4>
                                        <p className="mt-2 text-sm text-[#A5A9B7] max-w-md mx-auto">
                                            {copy.successDesc}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setStatus('idle')}
                                            className="mt-6 inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[0.06] px-6 py-2.5 text-sm font-medium text-[#F4F5FA] transition-colors hover:bg-white/10 cursor-pointer"
                                        >
                                            {copy.sendAnother}
                                        </button>
                                    </motion.div>
                                ) : (
                                    <motion.form
                                        key="form"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        onSubmit={handleSubmit}
                                        noValidate
                                        className="space-y-5"
                                    >
                                        {/* Hidden Honeypot Field (anti-spam) */}
                                        <div className="sr-only" aria-hidden="true">
                                            <label htmlFor="contact-website">Website</label>
                                            <input
                                                id="contact-website"
                                                name="website"
                                                type="text"
                                                tabIndex={-1}
                                                autoComplete="off"
                                                value={honeypot}
                                                onChange={(e) => setHoneypot(e.target.value)}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            {/* Name */}
                                            <div>
                                                <label
                                                    htmlFor="contact-name"
                                                    className="block text-xs font-medium uppercase tracking-[0.12em] text-[#A5A9B7] mb-2"
                                                >
                                                    {copy.nameLabel} <span className="text-[#8975FF]">*</span>
                                                </label>
                                                <input
                                                    id="contact-name"
                                                    name="name"
                                                    type="text"
                                                    required
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    placeholder={copy.namePlaceholder}
                                                    aria-invalid={Boolean(errors.name)}
                                                    className={`w-full rounded-xl border bg-[#0D0F16]/80 px-4 py-3 text-sm text-[#F4F5FA] placeholder-[#737989] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8975FF]/50 ${
                                                        errors.name
                                                            ? 'border-rose-400/70'
                                                            : 'border-white/12 focus:border-[#8975FF]'
                                                    }`}
                                                />
                                                {errors.name && (
                                                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                                                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                        <span>{errors.name}</span>
                                                    </p>
                                                )}
                                            </div>

                                            {/* Email */}
                                            <div>
                                                <label
                                                    htmlFor="contact-email"
                                                    className="block text-xs font-medium uppercase tracking-[0.12em] text-[#A5A9B7] mb-2"
                                                >
                                                    {copy.emailFieldLabel} <span className="text-[#8975FF]">*</span>
                                                </label>
                                                <input
                                                    id="contact-email"
                                                    name="email"
                                                    type="email"
                                                    inputMode="email"
                                                    required
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    placeholder={copy.emailPlaceholder}
                                                    aria-invalid={Boolean(errors.email)}
                                                    className={`w-full rounded-xl border bg-[#0D0F16]/80 px-4 py-3 text-sm text-[#F4F5FA] placeholder-[#737989] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8975FF]/50 ${
                                                        errors.email
                                                            ? 'border-rose-400/70'
                                                            : 'border-white/12 focus:border-[#8975FF]'
                                                    }`}
                                                />
                                                {errors.email && (
                                                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                                                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                        <span>{errors.email}</span>
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Subject */}
                                        <div>
                                            <label
                                                htmlFor="contact-subject"
                                                className="block text-xs font-medium uppercase tracking-[0.12em] text-[#A5A9B7] mb-2"
                                            >
                                                {copy.subjectLabel}
                                            </label>
                                            <input
                                                id="contact-subject"
                                                name="subject"
                                                type="text"
                                                value={subject}
                                                onChange={(e) => setSubject(e.target.value)}
                                                placeholder={copy.subjectPlaceholder}
                                                aria-invalid={Boolean(errors.subject)}
                                                className={`w-full rounded-xl border bg-[#0D0F16]/80 px-4 py-3 text-sm text-[#F4F5FA] placeholder-[#737989] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8975FF]/50 ${
                                                    errors.subject
                                                        ? 'border-rose-400/70'
                                                        : 'border-white/12 focus:border-[#8975FF]'
                                                }`}
                                            />
                                            {errors.subject && (
                                                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                    <span>{errors.subject}</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* Message */}
                                        <div>
                                            <label
                                                htmlFor="contact-message"
                                                className="block text-xs font-medium uppercase tracking-[0.12em] text-[#A5A9B7] mb-2"
                                            >
                                                {copy.messageLabel} <span className="text-[#8975FF]">*</span>
                                            </label>
                                            <textarea
                                                id="contact-message"
                                                name="message"
                                                rows={5}
                                                required
                                                value={message}
                                                onChange={(e) => setMessage(e.target.value)}
                                                placeholder={copy.messagePlaceholder}
                                                aria-invalid={Boolean(errors.message)}
                                                className={`w-full resize-y rounded-xl border bg-[#0D0F16]/80 px-4 py-3 text-sm text-[#F4F5FA] placeholder-[#737989] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8975FF]/50 ${
                                                    errors.message
                                                        ? 'border-rose-400/70'
                                                        : 'border-white/12 focus:border-[#8975FF]'
                                                }`}
                                            />
                                            {errors.message && (
                                                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                    <span>{errors.message}</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* Server error alert */}
                                        {status === 'error' && serverError && (
                                            <div
                                                role="alert"
                                                className="flex items-center gap-2.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                                            >
                                                <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                                                <span>{serverError}</span>
                                            </div>
                                        )}

                                        {/* Submit CTA */}
                                        <button
                                            type="submit"
                                            disabled={status === 'submitting'}
                                            className="group relative inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#8A75FF] via-[#668BFF] to-[#8ACBFF] px-8 py-3.5 text-sm font-semibold text-[#08090D] shadow-[0_8px_32px_rgba(137,117,255,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(137,117,255,0.28)] active:scale-95 touch-manipulation disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            {status === 'submitting' ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    <span>{copy.submittingBtn}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>{copy.submitBtn}</span>
                                                    <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                                                </>
                                            )}
                                        </button>
                                    </motion.form>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
