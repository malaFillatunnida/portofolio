import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FC, FormEvent, MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import confetti from 'canvas-confetti';
import { usePortfolioStore } from '../../data/store';
import { useMotionMode } from '../../motion/motionMode';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface FormErrors {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
}

export const ContactSection: FC = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const kunyitLayerRef = useRef<HTMLDivElement>(null);
    const copyBtnRef = useRef<HTMLButtonElement>(null);

    const { data, locale, submitContact } = usePortfolioStore();
    const { mode, motionOff } = useMotionMode();
    const isId = locale === 'id';

    const [copied, setCopied] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [honeypot, setHoneypot] = useState('');
    const [errors, setErrors] = useState<FormErrors>({});
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [serverError, setServerError] = useState('');

    const resolvedEmail = useMemo(() => {
        const raw = data?.settings?.email;
        if (!raw || raw === 'hello@fillscode.dev' || raw === 'hello@fillscode.tech') {
            return 'admin@fillscode.tech';
        }
        return raw;
    }, [data?.settings?.email]);

    const copy = useMemo(
        () =>
            isId
                ? {
                      heading: 'Mari terhubung.',
                      subtitle:
                          'Punya proyek atau kolaborasi yang ingin dibahas? Kirim email langsung atau tinggalkan pesan.',
                      copyBtn: 'Salin email',
                      copiedBtn: 'Email disalin',
                      sendEmail: 'Kirim email',
                      nameLabel: 'Nama',
                      emailLabel: 'Email',
                      subjectLabel: 'Subjek',
                      messageLabel: 'Pesan',
                      submitBtn: 'Kirim pesan',
                      submittingBtn: 'Mengirim...',
                      successTitle: 'Terkirim',
                      successDesc: 'Pesan Anda sudah kami terima.',
                      sendAnother: 'Kirim pesan lain',
                      errName: 'Isi nama lengkap (2–100 karakter).',
                      errEmail: 'Gunakan format email yang benar, misalnya nama@domain.com.',
                      errSubject: 'Subjek maksimal 150 karakter.',
                      errMessage: 'Tulis pesan minimal 10 karakter agar kami memahami konteksnya.',
                      errGeneric: 'Pesan gagal dikirim. Coba lagi sebentar atau gunakan tautan email.',
                  }
                : {
                      heading: "Let's connect.",
                      subtitle: 'Have a project or collaboration in mind? Copy our email or leave a note below.',
                      copyBtn: 'Copy email',
                      copiedBtn: 'Email copied',
                      sendEmail: 'Send email',
                      nameLabel: 'Name',
                      emailLabel: 'Email',
                      subjectLabel: 'Subject',
                      messageLabel: 'Message',
                      submitBtn: 'Send message',
                      submittingBtn: 'Sending...',
                      successTitle: 'Sent',
                      successDesc: 'Your message has been received.',
                      sendAnother: 'Send another message',
                      errName: 'Enter your name (2–100 characters).',
                      errEmail: 'Enter a valid email address, such as name@domain.com.',
                      errSubject: 'Keep subject within 150 characters.',
                      errMessage: 'Write at least 10 characters so we have enough context.',
                      errGeneric: 'Could not send your message. Try again or use the email link.',
                  },
        [isId],
    );

    // Clean up data-scene="contact" on unmount
    useEffect(() => {
        return () => {
            delete document.documentElement.dataset.scene;
        };
    }, []);

    useGSAP(
        () => {
            const sectionEl = sectionRef.current;
            const layerEl = kunyitLayerRef.current;
            if (!sectionEl || !layerEl) return;

            if (mode === 'still') {
                gsap.set(layerEl, { clipPath: 'circle(150% at 28px 32px)' });
                const observer = new IntersectionObserver(
                    ([entry]) => {
                        if (entry.isIntersecting) {
                            document.documentElement.dataset.scene = 'contact';
                        } else {
                            delete document.documentElement.dataset.scene;
                        }
                    },
                    { threshold: 0.35 },
                );
                observer.observe(sectionEl);
                return () => {
                    observer.disconnect();
                    delete document.documentElement.dataset.scene;
                };
            }

            gsap.set(layerEl, { clipPath: 'circle(0% at 28px 32px)' });

            gsap.to(layerEl, {
                clipPath: 'circle(150% at 28px 32px)',
                ease: 'none',
                scrollTrigger: {
                    trigger: sectionEl,
                    start: 'top top',
                    end: '+=60%',
                    pin: true,
                    scrub: 0.6,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => {
                        if (self.progress >= 0.7) {
                            document.documentElement.dataset.scene = 'contact';
                        } else {
                            delete document.documentElement.dataset.scene;
                        }
                    },
                    onLeaveBack: () => {
                        delete document.documentElement.dataset.scene;
                    },
                },
            });
        },
        { scope: sectionRef, dependencies: [mode] },
    );

    // Subtle magnet on primary button (fine pointer only in full mode)
    const handleMagnetMove = useCallback(
        (e: MouseEvent<HTMLButtonElement>) => {
            if (mode !== 'full' || !copyBtnRef.current) return;
            const rect = copyBtnRef.current.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
            const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
            gsap.to(copyBtnRef.current, { x: dx, y: dy, duration: 0.18, ease: 'power3.out' });
        },
        [mode],
    );

    const handleMagnetLeave = useCallback(() => {
        if (!copyBtnRef.current) return;
        gsap.to(copyBtnRef.current, { x: 0, y: 0, duration: 0.3, ease: 'expo.out' });
    }, []);

    const handleCopyEmail = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(resolvedEmail);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2600);
        } catch {
            // Fallback: still open mailto if clipboard is blocked
        }

        if (mode !== 'still' && !motionOff && copyBtnRef.current) {
            const rect = copyBtnRef.current.getBoundingClientRect();
            const originX = (rect.left + rect.width / 2) / window.innerWidth;
            const originY = (rect.top + rect.height / 2) / window.innerHeight;
            confetti({
                particleCount: 40,
                spread: 55,
                origin: { x: originX, y: originY },
                colors: ['#F2B223', '#E0405F', '#F1ECDD', '#5B72D6'],
                disableForReducedMotion: true,
            });
        }
    }, [mode, motionOff, resolvedEmail]);

    const validate = (): FormErrors => {
        const next: FormErrors = {};
        if (name.trim().length < 2 || name.trim().length > 100) next.name = copy.errName;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = copy.errEmail;
        if (subject.trim().length > 150) next.subject = copy.errSubject;
        if (message.trim().length < 10 || message.trim().length > 2000) next.message = copy.errMessage;
        return next;
    };

    const handleSubmit = async (e: FormEvent) => {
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
            if (!result.ok) throw new Error(result.error || copy.errGeneric);
            setStatus('success');
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');
            setHoneypot('');
        } catch (err) {
            setStatus('error');
            setServerError(err instanceof Error ? err.message : copy.errGeneric);
        }
    };

    return (
        <section
            id="kontak"
            ref={sectionRef}
            aria-labelledby="kontak-heading"
            className="relative z-20 min-h-screen bg-[#121A4F] overflow-x-clip scroll-mt-24"
        >
            {/* Kunyit background expanding from left simpul */}
            <div
                ref={kunyitLayerRef}
                className="relative min-h-screen bg-[#F2B223] text-[#0F1544] py-[var(--section-py)]"
            >
                <div className="weave-grid">
                    <div className="col-start-1 flex justify-center pt-3" aria-hidden="true">
                        <span className="block h-2.5 w-2.5 rounded-full border-2 border-[#B81E42] bg-[#B81E42]" />
                    </div>

                    <div className="col-start-2 lg:col-start-2 lg:col-span-11 grid grid-cols-1 lg:grid-cols-11 gap-12 items-start text-left">
                        {/* Left column: CTA & Copy Email */}
                        <div className="lg:col-span-5 flex flex-col items-start">
                            <h2 id="kontak-heading" className="scene-title text-[#0F1544]">
                                {copy.heading}
                            </h2>

                            <p className="mt-5 max-w-[54ch] text-[var(--text-base)] text-[#0F1544]">{copy.subtitle}</p>

                            <div className="mt-8 flex flex-wrap items-center gap-6">
                                <button
                                    ref={copyBtnRef}
                                    type="button"
                                    onClick={handleCopyEmail}
                                    onMouseMove={handleMagnetMove}
                                    onMouseLeave={handleMagnetLeave}
                                    className="btn-nila"
                                >
                                    {copied ? copy.copiedBtn : copy.copyBtn}
                                </button>

                                <a
                                    href={`mailto:${resolvedEmail}`}
                                    className="thread-link text-[#0F1544] font-semibold"
                                >
                                    {copy.sendEmail}
                                </a>
                            </div>

                            <p className="mt-4 text-sm text-[#0F1544]/80">{resolvedEmail}</p>
                        </div>

                        {/* Right column: Real Contact Form */}
                        <div className="lg:col-span-6 stitch-divider-ink pt-8 lg:pt-0 lg:border-t-0">
                            {status === 'success' ? (
                                <div className="py-8 flex flex-col items-start gap-4">
                                    <div className="flex items-center gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="inline-block h-3 w-3 rounded-full bg-[#B81E42]"
                                        />
                                        <h3 className="font-display text-2xl font-bold text-[#0F1544]">
                                            {copy.successTitle}
                                        </h3>
                                    </div>
                                    <p className="text-[var(--text-base)] text-[#0F1544]">{copy.successDesc}</p>
                                    <button
                                        type="button"
                                        onClick={() => setStatus('idle')}
                                        className="thread-link text-[#0F1544] font-semibold cursor-pointer"
                                    >
                                        {copy.sendAnother}
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
                                        <div>
                                            <label
                                                htmlFor="contact-name"
                                                className="block text-sm font-semibold text-[#0F1544] mb-1.5"
                                            >
                                                {copy.nameLabel}
                                            </label>
                                            <input
                                                id="contact-name"
                                                name="name"
                                                type="text"
                                                required
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                aria-invalid={Boolean(errors.name)}
                                                className="w-full rounded-[2px] border border-[#0F1544]/35 bg-[#F1ECDD] px-3.5 py-2.5 text-sm text-[#0F1544]"
                                            />
                                            {errors.name && (
                                                <p className="mt-1.5 text-xs font-semibold text-[#B81E42]">
                                                    {errors.name}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="contact-email"
                                                className="block text-sm font-semibold text-[#0F1544] mb-1.5"
                                            >
                                                {copy.emailLabel}
                                            </label>
                                            <input
                                                id="contact-email"
                                                name="email"
                                                type="email"
                                                inputMode="email"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                aria-invalid={Boolean(errors.email)}
                                                className="w-full rounded-[2px] border border-[#0F1544]/35 bg-[#F1ECDD] px-3.5 py-2.5 text-sm text-[#0F1544]"
                                            />
                                            {errors.email && (
                                                <p className="mt-1.5 text-xs font-semibold text-[#B81E42]">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-subject"
                                            className="block text-sm font-semibold text-[#0F1544] mb-1.5"
                                        >
                                            {copy.subjectLabel}
                                        </label>
                                        <input
                                            id="contact-subject"
                                            name="subject"
                                            type="text"
                                            value={subject}
                                            onChange={(e) => setSubject(e.target.value)}
                                            aria-invalid={Boolean(errors.subject)}
                                            className="w-full rounded-[2px] border border-[#0F1544]/35 bg-[#F1ECDD] px-3.5 py-2.5 text-sm text-[#0F1544]"
                                        />
                                        {errors.subject && (
                                            <p className="mt-1.5 text-xs font-semibold text-[#B81E42]">
                                                {errors.subject}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-message"
                                            className="block text-sm font-semibold text-[#0F1544] mb-1.5"
                                        >
                                            {copy.messageLabel}
                                        </label>
                                        <textarea
                                            id="contact-message"
                                            name="message"
                                            rows={4}
                                            required
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            aria-invalid={Boolean(errors.message)}
                                            className="w-full resize-y rounded-[2px] border border-[#0F1544]/35 bg-[#F1ECDD] px-3.5 py-2.5 text-sm text-[#0F1544]"
                                        />
                                        {errors.message && (
                                            <p className="mt-1.5 text-xs font-semibold text-[#B81E42]">
                                                {errors.message}
                                            </p>
                                        )}
                                    </div>

                                    {status === 'error' && serverError && (
                                        <p role="alert" className="text-sm font-semibold text-[#B81E42]">
                                            {serverError}
                                        </p>
                                    )}

                                    <button type="submit" disabled={status === 'submitting'} className="btn-nila">
                                        {status === 'submitting' ? copy.submittingBtn : copy.submitBtn}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;
