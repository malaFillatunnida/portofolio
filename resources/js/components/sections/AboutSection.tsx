import { useMemo } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Award,
  ArrowUpRight,
  Code2,
  Compass,
  Gauge,
  Layout,
  Sparkles,
} from 'lucide-react';
import { usePortfolioStore } from '../../data/store';
import { GlassPanel } from '../ui/GlassPanel';
import { SectionHeading } from '../ui/SectionHeading';

export const AboutSection: FC = () => {
  const { locale, data } = usePortfolioStore();
  const isId = locale === 'id';

  const capabilities = useMemo(
    () => [
      {
        id: 'frontend',
        icon: Code2,
        title: isId ? 'Pengembangan Frontend' : 'Frontend Development',
        description: isId
          ? 'Arsitektur React & TypeScript yang bersih, modular, dan mudah dirawat.'
          : 'Clean, modular React & TypeScript architecture built for long-term scale.',
        span: 'sm:col-span-2',
      },
      {
        id: 'uiux',
        icon: Layout,
        title: isId ? 'Desain UI / UX' : 'UI / UX & Interface Design',
        description: isId
          ? 'Sistem visual konsisten dengan hierarki tipografi dan interaksi yang jelas.'
          : 'Cohesive visual systems with crisp typography and intentional user flows.',
        span: '',
      },
      {
        id: 'creative',
        icon: Sparkles,
        title: isId ? 'Creative Development' : 'Creative Development',
        description: isId
          ? 'Koreografi GSAP & Motion yang halus tanpa mengorbankan performa.'
          : 'Expressive GSAP & Motion choreography tuned for smooth responsiveness.',
        span: '',
      },
      {
        id: 'performance',
        icon: Gauge,
        title: isId ? 'Performa & Aksesibilitas' : 'Performance & Accessibility',
        description: isId
          ? 'Semantik HTML, navigasi keyboard, dan optimasi aset lintas perangkat.'
          : 'Semantic markup, keyboard support, and fast loading across devices.',
        span: '',
      },
      {
        id: 'product',
        icon: Compass,
        title: isId ? 'Product Thinking' : 'Product Thinking',
        description: isId
          ? 'Menjembatani kebutuhan bisnis dan pengalaman pengguna menjadi produk nyata.'
          : 'Turning product goals and user needs into focused, shippable experiences.',
        span: '',
      },
    ],
    [isId]
  );

  const techStack = [
    'React',
    'TypeScript',
    'Next.js',
    'Tailwind CSS',
    'GSAP',
    'Motion',
    'Node.js',
    'Figma',
  ];

  const valueLabels = isId
    ? ['Design-minded', 'Detail-focused', 'Always learning']
    : ['Design-minded', 'Detail-focused', 'Always learning'];

  const featuredCertificates = useMemo(() => {
    const certs = data?.certificates ?? [];
    const featured = certs.filter((c) => c.featured);
    return (featured.length > 0 ? featured : certs).slice(0, 3);
  }, [data?.certificates]);

  return (
    <section
      id="about"
      className="relative z-10 py-24 md:py-36 scroll-mt-24"
    >
      <div className="mx-auto w-[min(100%-32px,1320px)]">
        <SectionHeading
          eyebrow={isId ? 'Tentang Apa yang Saya Kerjakan' : 'A little about what I do'}
          title={
            isId
              ? 'Mengubah ide menjadi pengalaman digital.'
              : 'Turning ideas into digital experiences.'
          }
          accentWord={isId ? 'pengalaman digital.' : 'digital experiences.'}
        />

        {/* Split Layout: Left Narrative + Right Capabilities Bento */}
        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col gap-7"
          >
            <div className="space-y-4 text-base sm:text-[17px] leading-[1.7] text-[#A5A9B7]">
              <p>
                {isId
                  ? 'Di Fills Code, setiap antarmuka dimulai dari pemahaman masalah yang nyata—lalu diterjemahkan menjadi sistem desain yang rapi dan kode frontend yang cepat.'
                  : 'At Fills Code, every interface starts with understanding the real problem—then translating it into a cohesive design system and fast, maintainable frontend code.'}
              </p>
              <p>
                {isId
                  ? 'Fokus utama kami adalah keseimbangan antara estetika editorial gelap, kejelasan informasi, dan micro-interaction yang terasa alami di desktop maupun mobile.'
                  : 'The focus is balancing dark editorial aesthetics, clear information hierarchy, and micro-interactions that feel natural on both desktop and mobile.'}
              </p>
            </div>

            {/* Value labels */}
            <div className="flex flex-wrap gap-2.5">
              {valueLabels.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-[rgba(137,117,255,0.28)] bg-[rgba(137,117,255,0.10)] px-3.5 py-1.5 text-xs font-medium text-[#F4F5FA]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A99BFF]" />
                  {label}
                </span>
              ))}
            </div>

            {/* Tech stack chips */}
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737989]">
                {isId ? 'Teknologi Utama' : 'Core Stack'}
              </p>
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-xl border border-[rgba(235,239,255,0.12)] bg-[rgba(20,22,31,0.58)] px-3 py-1.5 text-xs font-medium text-[#A5A9B7] transition-colors hover:border-[rgba(137,117,255,0.38)] hover:text-[#F4F5FA]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column: Capabilities Bento Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <motion.div
                  key={cap.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={cap.span}
                >
                  <GlassPanel
                    hoverable
                    className="group h-full p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(235,239,255,0.14)] bg-gradient-to-br from-[#8975FF]/20 via-[#668BFF]/10 to-transparent text-[#A99BFF] transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[11px] text-[#737989]">
                        0{idx + 1}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-[#F4F5FA]">
                        {cap.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#A5A9B7]">
                        {cap.description}
                      </p>
                    </div>
                  </GlassPanel>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Featured Certificates Strip linking to /certificates */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14"
        >
          <GlassPanel
            variant="subtle"
            className="px-6 py-6 sm:px-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex items-start sm:items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[rgba(137,117,255,0.3)] bg-[rgba(137,117,255,0.14)] text-[#A99BFF]">
                <Award className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A99BFF]">
                  {isId ? 'Sertifikasi Pilihan' : 'Featured Certificates'}
                </p>
                <p className="mt-0.5 text-sm sm:text-base font-medium text-[#F4F5FA]">
                  {featuredCertificates.length > 0
                    ? featuredCertificates
                        .map((c) => c.title?.[locale] || c.title?.en)
                        .filter(Boolean)
                        .join(' · ')
                    : isId
                    ? 'Kredensial terverifikasi dalam pengembangan web & desain antarmuka.'
                    : 'Verified credentials in modern web engineering & interface design.'}
                </p>
              </div>
            </div>

            <Link
              to="/certificates"
              className="group inline-flex shrink-0 items-center gap-2 self-start lg:self-auto rounded-full border border-[rgba(235,239,255,0.16)] bg-[rgba(20,22,31,0.72)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F4F5FA] transition-all hover:border-[rgba(137,117,255,0.45)] hover:bg-[rgba(137,117,255,0.16)]"
            >
              <span>
                {isId ? 'Lihat Semua Sertifikat' : 'View Certificates'}
              </span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </GlassPanel>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
