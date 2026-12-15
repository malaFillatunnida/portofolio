import type { PortfolioState } from './types';

export const seedData: PortfolioState = {
    projects: [
        {
            id: 'proj-duitai',
            slug: {
                en: 'duitai-personal-finance',
                id: 'duitai-asisten-keuangan',
            },
            title: {
                en: 'DuitAI — AI Personal Finance Assistant',
                id: 'DuitAI — Asisten Keuangan Pribadi AI',
            },
            category: {
                en: 'Product Design & AI',
                id: 'Desain Produk & AI',
            },
            summary: {
                en: 'Intelligent expense tracking, receipt parsing, and conversational cash-flow insights built for everyday clarity.',
                id: 'Pencatatan pengeluaran cerdas, pembacaan struk otomatis, dan analisis arus kas berbasis percakapan.',
            },
            description: {
                en: `## Overview
DuitAI reimagines personal finance by turning natural-language chat and receipt photos into structured budgets and actionable forecasts.

### Key Highlights
- **Conversational Logging:** Record transactions in seconds using natural Indonesian or English phrasing.
- **Smart Categorization:** Automated spending classification with monthly anomaly alerts.
- **Real-time Cashflow Dashboard:** Clean dark-mode analytics designed for quick daily check-ins.`,
                id: `## Ringkasan
DuitAI merancang ulang pengelolaan keuangan pribadi dengan mengubah pesan chat alami dan foto struk menjadi anggaran terstruktur serta proyeksi arus kas.

### Sorotan Utama
- **Pencatatan Percakapan:** Catat transaksi dalam hitungan detik dengan bahasa sehari-hari.
- **Kategorisasi Cerdas:** Klasifikasi pengeluaran otomatis beserta peringatan anomali bulanan.
- **Dashboard Arus Kas Real-time:** Analitik mode gelap yang ringkas dan mudah dipantau setiap hari.`,
            },
            cover: '/assets/porto/Thumbnail_03_DuitAI.jpg',
            gallery: ['/assets/porto/Thumbnail_03_DuitAI.jpg'],
            tags: ['React', 'TypeScript', 'Tailwind CSS', 'AI Integration', 'UI/UX'],
            href: 'https://fillscode.tech/projects/duitai',
            status: 'published',
            featured: true,
            order: 1,
            year: '2025',
            client: 'Internal Product',
        },
        {
            id: 'proj-wonolopo',
            slug: {
                en: 'portal-kelurahan-wonolopo',
                id: 'portal-kelurahan-wonolopo',
            },
            title: {
                en: 'Portal Kelurahan Wonolopo',
                id: 'Portal Kelurahan Wonolopo',
            },
            category: {
                en: 'Web Development & Civic Tech',
                id: 'Pengembangan Web & Layanan Publik',
            },
            summary: {
                en: 'Modern civic portal streamlining administrative guides, community news, and public transparency for Wonolopo.',
                id: 'Portal layanan warga modern untuk informasi administrasi, berita komunitas, dan transparansi publik Kelurahan Wonolopo.',
            },
            description: {
                en: `## Overview
Built to modernize local government communication in Semarang, Portal Kelurahan Wonolopo organizes public services, document requirements, and neighborhood announcements into an accessible mobile-first platform.

### Key Highlights
- **Service Directory:** Step-by-step civic administration checklists so citizens arrive prepared.
- **Responsive Performance:** Lightweight pages optimized for low-bandwidth mobile connections.
- **Editorial Newsroom:** Structured updates for community events and village initiatives.`,
                id: `## Ringkasan
Dibangun untuk memodernisasi komunikasi layanan publik di Semarang, Portal Kelurahan Wonolopo merangkum panduan administrasi, syarat dokumen, dan kabar warga dalam satu platform mobile-first.

### Sorotan Utama
- **Direktori Layanan:** Panduan langkah demi langkah pengurusan surat agar warga datang dengan berkas lengkap.
- **Performa Ringan:** Halaman dioptimalkan untuk koneksi seluler yang beragam.
- **Kanal Berita Warga:** Informasi kegiatan kampung dan program kelurahan yang tertata rapi.`,
            },
            cover: '/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg',
            gallery: ['/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg'],
            tags: ['React', 'TypeScript', 'Tailwind CSS', 'Accessibility', 'SEO'],
            status: 'published',
            featured: true,
            order: 2,
            year: '2025',
            client: 'Kelurahan Wonolopo',
        },
        {
            id: 'proj-kotalama',
            slug: {
                en: 'kota-lama-semarang-heritage',
                id: 'kota-lama-semarang-heritage',
            },
            title: {
                en: 'Kota Lama Semarang — Heritage Explorer',
                id: 'Kota Lama Semarang — Eksplorasi Heritage',
            },
            category: {
                en: 'Creative Web & Editorial',
                id: 'Web Kreatif & Editorial',
            },
            summary: {
                en: 'Interactive cultural storytelling experience showcasing historic landmarks and architectural trails of Kota Lama.',
                id: 'Pengalaman penceritaan budaya interaktif yang menampilkan bangunan bersejarah dan rute arsitektur Kota Lama.',
            },
            description: {
                en: `## Overview
An editorial web showcase celebrating the colonial-era architecture and living culture of Semarang's Old Town through rich typography, curated routes, and smooth scroll choreography.

### Key Highlights
- **Curated Walking Trails:** Visual story cards guiding visitors through iconic heritage spots.
- **Editorial Typography:** High-contrast serif and sans pairings inspired by archival print.
- **Interactive Map & Gallery:** Seamless browsing across desktop and mobile viewports.`,
                id: `## Ringkasan
Etalase web editorial yang mengangkat arsitektur bersejarah dan kehidupan budaya Kota Lama Semarang melalui tipografi tegas, rute kurasi, dan koreografi scroll yang halus.

### Sorotan Utama
- **Rute Jalan Kaki Terkurasi:** Kartu cerita visual yang memandu pengunjung menyusuri titik ikonik.
- **Tipografi Editorial:** Perpaduan serif dan sans kontras tinggi yang terinspirasi arsip cetak.
- **Galeri Interaktif:** Pengalaman jelajah yang mulus di desktop maupun ponsel.`,
            },
            cover: '/assets/porto/Thumbnail_02_Kota_Lama_Semarang.jpg',
            gallery: ['/assets/porto/Thumbnail_02_Kota_Lama_Semarang.jpg'],
            tags: ['GSAP', 'Motion', 'Editorial Design', 'TypeScript'],
            status: 'published',
            featured: true,
            order: 3,
            year: '2024',
            client: 'Semarang Heritage Initiative',
        },
        {
            id: 'proj-gumelar',
            slug: {
                en: 'pt-gumelar-enterprise-platform',
                id: 'platform-pt-gumelar-enterprise',
            },
            title: {
                en: 'PT Gumelar Enterprise — Corporate Platform',
                id: 'PT Gumelar Enterprise — Platform Korporat',
            },
            category: {
                en: 'Enterprise Web & Branding',
                id: 'Web Korporat & Branding',
            },
            summary: {
                en: 'Structured corporate presence and B2B capability showcase designed for credibility, speed, and lead conversion.',
                id: 'Profil perusahaan terstruktur dan etalase kapabilitas B2B yang dirancang untuk kredibilitas, kecepatan, dan konversi.',
            },
            description: {
                en: `## Overview
PT Gumelar Enterprise needed a decisive digital upgrade to present its multi-sector services, operational standards, and partner inquiry pipeline with clarity.

### Key Highlights
- **B2B Lead Flow:** Streamlined inquiry touchpoints tailored for procurement teams.
- **Modular Service Architecture:** Clear breakdown of divisions, certifications, and project history.
- **Technical SEO & Speed:** Fast static-first delivery with structured metadata.`,
                id: `## Ringkasan
PT Gumelar Enterprise membutuhkan pembaruan digital untuk menampilkan layanan lintas sektor, standar operasional, dan jalur penawaran mitra secara meyakinkan.

### Sorotan Utama
- **Alur Kontak B2B:** Titik masuk pertanyaan yang ringkas bagi tim pengadaan.
- **Arsitektur Layanan Modular:** Penjelasan divisi, sertifikasi, dan rekam jejak proyek secara jelas.
- **Kecepatan & SEO Teknis:** Pemuatan cepat dengan metadata terstruktur.`,
            },
            cover: '/assets/porto/Thumbnail_04_PT_Gumelar_Enterprise.jpg',
            gallery: ['/assets/porto/Thumbnail_04_PT_Gumelar_Enterprise.jpg'],
            tags: ['React', 'Tailwind CSS', 'Corporate UI', 'Performance'],
            status: 'published',
            featured: true,
            order: 4,
            year: '2024',
            client: 'PT Gumelar Enterprise',
        },
    ],
    articles: [
        {
            id: 'art-motion-architecture',
            slug: {
                en: 'choreographing-motion-without-jank',
                id: 'koreografi-motion-tanpa-mengorbankan-performa',
            },
            title: {
                en: 'Choreographing Motion in React Without Fighting Layout',
                id: 'Mengatur Koreografi Motion di React Tanpa Mengorbankan Performa',
            },
            excerpt: {
                en: 'How we split responsibilities between Motion for React, GSAP ScrollTrigger, and Lenis so animations stay crisp at 60fps.',
                id: 'Cara kami membagi peran antara Motion for React, GSAP ScrollTrigger, dan Lenis agar animasi tetap mulus di 60fps.',
            },
            content: {
                en: `Modern web interfaces feel alive when motion clarifies hierarchy instead of competing for attention.

### Clear Ownership Between Libraries
One of the fastest ways to introduce subtle jank is letting two animation engines mutate \`transform\` or \`opacity\` on the same DOM node. In our stack:

- **Motion for React** owns component-level state: hover states, layout capsules, drawers, and presence transitions.
- **GSAP + ScrollTrigger** owns multi-element timelines and scroll-linked choreography.
- **CSS Transitions** handle simple color, border, and shadow micro-feedback.

\`\`\`tsx
// Wrap GSAP-controlled containers separately from Motion children
<div ref={gsapSectionRef}>
  <motion.div whileHover={{ y: -2 }}>Card Content</motion.div>
</div>
\`\`\`

### Respecting User Preferences
Every motion layer must honor \`prefers-reduced-motion\`. Using \`<MotionConfig reducedMotion="user">\` and checking media queries before initializing smooth scroll ensures everyone gets a fast, accessible experience.`,
                id: `Antarmuka web modern terasa hidup ketika animasi memperjelas hierarki, bukan berebut perhatian.

### Pembagian Tugas Antar-Library
Salah satu penyebab tersering animasi terasa patah adalah dua engine menulis properti \`transform\` atau \`opacity\` pada elemen DOM yang sama. Dalam stack kami:

- **Motion for React** mengelola state komponen: hover, layout capsule, drawer, dan transisi mount/unmount.
- **GSAP + ScrollTrigger** mengelola timeline terkoordinasi dan koreografi berbasis scroll.
- **CSS Transitions** menangani perubahan warna, border, dan bayangan ringan.

\`\`\`tsx
// Pisahkan elemen yang dikendalikan GSAP dan Motion
<div ref={gsapSectionRef}>
  <motion.div whileHover={{ y: -2 }}>Konten Kartu</motion.div>
</div>
\`\`\`

### Menghormati Preferensi Pengguna
Setiap lapisan animasi wajib menghormati \`prefers-reduced-motion\`. Dengan \`<MotionConfig reducedMotion="user">\` dan pengecekan media query sebelum mengaktifkan smooth scroll, semua pengunjung tetap mendapatkan pengalaman yang nyaman.`,
            },
            cover: '/assets/porto/Thumbnail_02_Kota_Lama_Semarang.jpg',
            category: {
                en: 'Engineering',
                id: 'Rekayasa Web',
            },
            tags: ['React', 'GSAP', 'Motion', 'Performance'],
            status: 'published',
            publishedAt: '2026-02-18',
            readingTimeMinutes: 5,
            author: 'Saxs',
        },
        {
            id: 'art-glass-design-system',
            slug: {
                en: 'designing-dark-glass-interfaces-with-contrast',
                id: 'merancang-antarmuka-dark-glass-dengan-kontras-terjaga',
            },
            title: {
                en: 'Designing Dark Glass Interfaces That Stay Readable',
                id: 'Merancang Antarmuka Dark Glass yang Tetap Nyaman Dibaca',
            },
            excerpt: {
                en: 'Practical rules for layering charcoal surfaces, hairline borders, and ambient violet glow without sacrificing WCAG contrast.',
                id: 'Panduan praktis menyusun lapisan permukaan gelap, border tipis, dan cahaya ambient tanpa mengorbankan keterbacaan.',
            },
            content: {
                en: `Glassmorphism often fails when everything is translucent and nothing has clear visual anchors.

### Three Rules We Follow
1. **Anchor on Deep Indigo, Not Pure Black:** Using \`#121A4F\` and \`#1F2E8C\` creates depth without harsh contrast spikes.
2. **Stitch Hairlines:** A \`1px\` dashed border at \`rgba(201, 195, 176, 0.4)\` defines edges cleanly without translucency.
3. **Disciplined Accent Usage:** One kunyit accent and a single benang thread seam highlight one focal phrase per section—never every card.`,
                id: `Glassmorphism sering gagal ketika seluruh elemen dibuat transparan tanpa jangkar visual yang jelas.

### Tiga Aturan yang Kami Pegang
1. **Gunakan Indigo Pekat, Bukan Hitam Pekat:** Kombinasi \`#121A4F\` dan \`#1F2E8C\` memberi kedalaman tanpa kontras yang menyilaukan.
2. **Garis Jahitan Tipis:** Border \`1px\` putus-putus dengan \`rgba(201, 195, 176, 0.4)\` mempertegas batas kartu tanpa transparansi.
3. **Aksen yang Terukur:** Satu aksen kunyit dan satu garis benang merah hanya dipakai untuk satu fokus utama per bagian.`,
            },
            cover: '/assets/porto/Thumbnail_04_PT_Gumelar_Enterprise.jpg',
            category: {
                en: 'Design Systems',
                id: 'Sistem Desain',
            },
            tags: ['UI/UX', 'Design Tokens', 'Accessibility', 'CSS'],
            status: 'published',
            publishedAt: '2026-01-24',
            readingTimeMinutes: 4,
            author: 'Fills',
        },
        {
            id: 'art-building-duitai',
            slug: {
                en: 'lessons-from-designing-duitai',
                id: 'pembelajaran-merancang-produk-duitai',
            },
            title: {
                en: 'Designing DuitAI: Making Expense Tracking Effortless',
                id: 'Merancang DuitAI: Membuat Pencatatan Keuangan Terasa Ringan',
            },
            excerpt: {
                en: 'Why reducing input friction matters more than adding another chart when people track daily spending.',
                id: 'Mengapa mengurangi hambatan input jauh lebih penting daripada menambah grafik saat pengguna mencatat pengeluaran harian.',
            },
            content: {
                en: `Most finance apps are abandoned within two weeks because logging a coffee takes five taps and three dropdowns.

### Designing Around Zero-Friction Capture
With DuitAI, our priority was compressing capture time down to a single sentence or photo. Once the data is structured automatically, the dashboard can stay calm and focused on weekly cashflow health.`,
                id: `Sebagian besar aplikasi keuangan ditinggalkan dalam dua minggu karena mencatat satu transaksi butuh terlalu banyak ketukan.

### Fokus pada Input Tanpa Hambatan
Di DuitAI, prioritas kami adalah meringkas pencatatan menjadi satu kalimat singkat atau foto struk. Setelah data tersusun otomatis, tampilan dashboard bisa tetap tenang dan fokus pada kesehatan arus kas mingguan.`,
            },
            cover: '/assets/porto/Thumbnail_03_DuitAI.jpg',
            category: {
                en: 'Product Case Study',
                id: 'Studi Kasus Produk',
            },
            tags: ['Product Design', 'AI UX', 'DuitAI'],
            status: 'published',
            publishedAt: '2025-12-10',
            readingTimeMinutes: 6,
            author: 'Fills',
        },
    ],
    certificates: [
        {
            id: 'cert-meta-frontend',
            title: {
                en: 'Meta Front-End Developer Professional Certificate',
                id: 'Sertifikat Profesional Meta Front-End Developer',
            },
            issuer: 'Meta / Coursera',
            issuedAt: '2024-09',
            credentialId: 'META-FE-2024-FC01',
            credentialUrl: 'https://coursera.org',
            image: '/assets/porto/Thumbnail_03_DuitAI.jpg',
            description: {
                en: 'Advanced React patterns, semantic accessibility, responsive UI engineering, and automated testing.',
                id: 'Pola lanjutan React, aksesibilitas semantik, rekayasa UI responsif, dan pengujian otomatis.',
            },
            featured: true,
            order: 1,
        },
        {
            id: 'cert-google-ux',
            title: {
                en: 'Google UX Design Specialization',
                id: 'Spesialisasi Desain UX Google',
            },
            issuer: 'Google',
            issuedAt: '2024-05',
            credentialId: 'GOOG-UX-2024-FC02',
            credentialUrl: 'https://coursera.org',
            image: '/assets/porto/Thumbnail_02_Kota_Lama_Semarang.jpg',
            description: {
                en: 'End-to-end user research, wireframing, interactive prototyping, and usability testing.',
                id: 'Riset pengguna menyeluruh, wireframing, prototipe interaktif, dan uji kebergunaan.',
            },
            featured: true,
            order: 2,
        },
        {
            id: 'cert-ts-architecture',
            title: {
                en: 'TypeScript & Modern Web Architecture',
                id: 'TypeScript & Arsitektur Web Modern',
            },
            issuer: 'Dicoding Indonesia',
            issuedAt: '2025-01',
            credentialId: 'DCD-TS-2025-FC03',
            credentialUrl: 'https://dicoding.com',
            image: '/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg',
            description: {
                en: 'Type-safe frontend systems, performance profiling, and progressive web delivery.',
                id: 'Sistem frontend type-safe, profiling performa, dan pengiriman aplikasi web modern.',
            },
            featured: true,
            order: 3,
        },
    ],
    testimonials: [
        {
            id: 'test-1',
            quote: {
                en: 'Fills Code translated our complex service requirements into a clean, fast civic portal that residents can actually navigate on their phones without confusion.',
                id: 'Fills Code menerjemahkan kebutuhan layanan kami yang kompleks menjadi portal warga yang bersih, cepat, dan mudah digunakan langsung dari ponsel.',
            },
            name: 'Budi Santoso',
            role: {
                en: 'Public Service Coordinator',
                id: 'Koordinator Layanan Publik',
            },
            company: 'Kelurahan Wonolopo',
            rating: 5,
            verified: true,
            consentGiven: true,
            status: 'published',
        },
        {
            id: 'test-2',
            quote: {
                en: 'Their attention to visual craft and engineering discipline stood out from day one. Every interaction felt intentional, and delivery stayed ahead of schedule.',
                id: 'Perhatian mereka pada detail visual dan disiplin engineering sangat terasa sejak hari pertama. Setiap interaksi terasa matang dan selesai tepat waktu.',
            },
            name: 'Rina Kusuma',
            role: {
                en: 'Head of Digital Operations',
                id: 'Kepala Operasional Digital',
            },
            company: 'PT Gumelar Enterprise',
            rating: 5,
            verified: true,
            consentGiven: true,
            status: 'published',
        },
        {
            id: 'test-3',
            quote: {
                en: 'Collaborating with Fills and Saxs feels like working with a cohesive product team—design systems, motion, and clean TypeScript all click together.',
                id: 'Berkolaborasi dengan Fills dan Saxs terasa seperti bekerja dengan tim produk yang solid—sistem desain, motion, dan kode TypeScript berjalan selaras.',
            },
            name: 'Dimas Pratama',
            role: {
                en: 'Product Lead',
                id: 'Product Lead',
            },
            company: 'Semarang Creative Collective',
            rating: 5,
            verified: true,
            consentGiven: true,
            status: 'published',
        },
    ],
    team: [
        {
            id: 'fills',
            name: 'Fills',
            role: {
                en: 'Product Designer & Frontend Creative',
                id: 'Desainer Produk & Frontend Kreatif',
            },
            bio: {
                en: 'Shapes visual systems, editorial typography, and intuitive user flows—turning complex product ideas into tactile, human-centered interfaces.',
                id: 'Merancang sistem visual, tipografi editorial, dan alur pengguna yang intuitif—mengubah ide kompleks menjadi antarmuka yang nyaman digunakan.',
            },
            portrait: '/assets/image/fills.webp',
            socials: [
                { label: 'GitHub', href: 'https://github.com/malaFillatunnida' },
                { label: 'Instagram', href: 'https://instagram.com/fills_code' },
                { label: 'Facebook', href: 'https://facebook.com/fillscode' },
            ],
            specialties: ['UI/UX Design', 'Design Systems', 'Editorial Craft', 'Prototyping'],
        },
        {
            id: 'saxs',
            name: 'Saxs',
            role: {
                en: 'Full-Stack Engineer & Motion Architect',
                id: 'Full-Stack Engineer & Arsitek Motion',
            },
            bio: {
                en: 'Builds resilient web architectures, fluid GSAP/Motion choreography, and fast, accessible TypeScript applications from concept to production.',
                id: 'Membangun arsitektur web yang tangguh, koreografi GSAP/Motion yang mulus, serta aplikasi TypeScript yang cepat dan aksesibel hingga produksi.',
            },
            portrait: '/assets/image/saxs.webp',
            socials: [
                { label: 'GitHub', href: 'https://github.com/malaFillatunnida' },
                { label: 'Instagram', href: 'https://instagram.com/fills_code' },
                { label: 'Facebook', href: 'https://facebook.com/fillscode' },
            ],
            specialties: ['React & TypeScript', 'GSAP & Motion', 'System Architecture', 'Performance'],
        },
    ],
    skillGroups: [
        {
            id: 'sg-frontend',
            title: {
                en: 'Frontend Engineering',
                id: 'Rekayasa Frontend',
            },
            description: {
                en: 'Component-driven, type-safe interfaces engineered for speed, maintainability, and responsiveness.',
                id: 'Antarmuka berbasis komponen yang type-safe, cepat, mudah dirawat, dan responsif di berbagai layar.',
            },
            icon: 'Code2',
            order: 1,
            skills: [
                { name: 'React 19', showInHero: true },
                { name: 'TypeScript', showInHero: true },
                { name: 'Tailwind CSS', showInHero: true },
                { name: 'Vite' },
            ],
        },
        {
            id: 'sg-design',
            title: {
                en: 'UI/UX & Interface Design',
                id: 'Desain UI/UX & Antarmuka',
            },
            description: {
                en: 'Editorial hierarchy, dark glassmorphic systems, and accessible interaction patterns.',
                id: 'Hierarki editorial, sistem dark glassmorphism, dan pola interaksi yang aksesibel.',
            },
            icon: 'Palette',
            order: 2,
            skills: [
                { name: 'Design Systems', showInHero: true },
                { name: 'Figma' },
                { name: 'Editorial Typography' },
                { name: 'Prototyping' },
            ],
        },
        {
            id: 'sg-motion',
            title: {
                en: 'Creative & Motion Dev',
                id: 'Pengembangan Kreatif & Motion',
            },
            description: {
                en: 'Purposeful animation choreography using Motion for React, GSAP ScrollTrigger, and Lenis.',
                id: 'Koreografi animasi terarah menggunakan Motion for React, GSAP ScrollTrigger, dan Lenis.',
            },
            icon: 'Sparkles',
            order: 3,
            skills: [
                { name: 'Motion for React', showInHero: true },
                { name: 'GSAP ScrollTrigger', showInHero: true },
                { name: 'Lenis' },
                { name: 'SVG Choreography' },
            ],
        },
        {
            id: 'sg-architecture',
            title: {
                en: 'Performance & Product Thinking',
                id: 'Performa & Pemikiran Produk',
            },
            description: {
                en: 'Semantic HTML, Core Web Vitals optimization, bilingual SEO, and pragmatic backend integration.',
                id: 'HTML semantik, optimasi Core Web Vitals, SEO dwibahasa, dan integrasi backend yang pragmatis.',
            },
            icon: 'Cpu',
            order: 4,
            skills: [
                { name: 'Web Accessibility' },
                { name: 'Core Web Vitals' },
                { name: 'Laravel Rust' },
                { name: 'MySQL' },
            ],
        },
    ],
    messages: [
        {
            id: 'msg-seed-1',
            name: 'Nadia Wijaya',
            email: 'nadia@nusantaratech.id',
            subject: 'Company Profile & Interactive Showcase',
            message:
                'Hi Fills Code team, we loved your Kota Lama and DuitAI work. Would you be available next month for a custom product landing page?',
            locale: 'en',
            status: 'new',
            createdAt: '2026-03-01T09:30:00.000Z',
        },
        {
            id: 'msg-seed-2',
            name: 'Bima Prakoso',
            email: 'bima@semarangdigital.id',
            subject: 'Redesign Portal Layanan Publik',
            message:
                'Halo Fills Code, kami melihat Portal Kelurahan Wonolopo dan tertarik berdiskusi untuk pengembangan dashboard layanan warga yang ringan dan ramah mobile.',
            locale: 'id',
            status: 'replied',
            createdAt: '2026-02-26T13:15:00.000Z',
        },
        {
            id: 'msg-seed-3',
            name: 'Clara Hendrawan',
            email: 'clara@atelierstudio.co',
            subject: 'Design System & Motion Audit',
            message:
                'We are scaling our SaaS frontend and need a cohesive dark-mode glassmorphism token system plus GSAP/Motion choreography.',
            locale: 'en',
            status: 'read',
            createdAt: '2026-02-20T08:45:00.000Z',
        },
    ],
    settings: {
        brandName: 'fills code',
        monogram: 'FW',
        tagline: {
            en: 'Build. Design. Innovate.',
            id: 'Build. Design. Innovate.',
        },
        heroEyebrow: {
            en: 'Creative Web & Product Studio',
            id: 'Studio Web & Produk Kreatif',
        },
        heroTitle: 'Fills Code',
        heroSubtitle: {
            en: 'Crafting modern web experiences with clean code, thoughtful design, and creative ideas.',
            id: 'Merancang pengalaman web modern dengan kode bersih, desain penuh pertimbangan, dan ide kreatif.',
        },
        heroPortrait: '/assets/image/hero.webp',
        aboutEyebrow: {
            en: 'A little about what we do',
            id: 'Sekilas tentang apa yang kami kerjakan',
        },
        aboutTitle: {
            en: 'Turning ideas into digital experiences.',
            id: 'Mengubah ide menjadi pengalaman digital.',
        },
        aboutBio: {
            en: 'Fills Code is a two-person creative development studio based in Semarang. We partner with founders, institutions, and growing teams to design and engineer web products that feel unmistakable, fast, and human.',
            id: 'Fills Code adalah studio pengembangan kreatif beranggotakan dua orang yang berbasis di Semarang. Kami bermitra dengan founder, institusi, dan tim yang sedang berkembang untuk merancang produk web yang cepat, khas, dan ramah pengguna.',
        },
        email: 'admin@fillscode.tech',
        phone: '',
        location: {
            en: 'Semarang, Indonesia',
            id: 'Semarang, Indonesia',
        },
        workingHours: {
            en: 'Mon – Fri · 09:00 – 17:00 WIB',
            id: 'Sen – Jum · 09:00 – 17:00 WIB',
        },
        availabilityStatus: true,
        availabilityLabel: {
            en: 'Available for new projects',
            id: 'Tersedia untuk proyek baru',
        },
        socials: [
            { label: 'Instagram', href: 'https://instagram.com/fills_code' },
            { label: 'Facebook', href: 'https://facebook.com/fillscode' },
            { label: 'GitHub', href: 'https://github.com/malaFillatunnida' },
            { label: 'Website', href: 'https://fillscode.tech' },
        ],
        stats: [
            {
                label: { en: 'Focus', id: 'Fokus' },
                value: 'Design-minded',
            },
            {
                label: { en: 'Craft', id: 'Ketelitian' },
                value: 'Detail-focused',
            },
            {
                label: { en: 'Mindset', id: 'Pola Pikir' },
                value: 'Always learning',
            },
        ],
        seoTitle: {
            en: 'Fills Code — Build. Design. Innovate.',
            id: 'Fills Code — Build. Design. Innovate.',
        },
        seoDescription: {
            en: 'Creative web development & product design studio by Fills & Saxs.',
            id: 'Studio pengembangan web kreatif & desain produk oleh Fills & Saxs.',
        },
    },
    activityLogs: [
        {
            id: 'log-1',
            actor: 'Saxs',
            action: 'publish',
            entity: 'Project',
            entityId: 'proj-duitai',
            summary: 'Published DuitAI — AI Personal Finance Assistant',
            timestamp: '2026-03-01T08:00:00.000Z',
        },
        {
            id: 'log-2',
            actor: 'Fills',
            action: 'publish',
            entity: 'Article',
            entityId: 'art-glass-design-system',
            summary: 'Published Designing Dark Glass Interfaces That Stay Readable',
            timestamp: '2026-02-24T14:20:00.000Z',
        },
        {
            id: 'log-3',
            actor: 'Saxs',
            action: 'update',
            entity: 'Certificate',
            entityId: 'cert-fullstack',
            summary: 'Verified Fullstack TypeScript & Laravel Rust Architecture credential',
            timestamp: '2026-02-18T11:05:00.000Z',
        },
        {
            id: 'log-4',
            actor: 'Fills',
            action: 'create',
            entity: 'Settings',
            entityId: 'site-settings',
            summary: 'Migrated portfolio backend snapshot & MySQL schema',
            timestamp: '2026-02-12T16:40:00.000Z',
        },
    ],
};
