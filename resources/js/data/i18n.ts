import type { Locale } from './types';

export interface TranslationDictionary {
    nav: {
        home: string;
        work: string;
        articles: string;
        about: string;
        certificates: string;
        contactMe: string;
        admin: string;
        openMenu: string;
        closeMenu: string;
        switchLanguage: string;
    };
    hero: {
        scrollDown: string;
        viewWork: string;
        contactMe: string;
        skillsCardTitle: string;
        projectsCardTitle: string;
        innovativeTitle: string;
        innovativeSubtitle: string;
    };
    about: {
        eyebrow: string;
        title: string;
        capabilitiesTitle: string;
        techStackTitle: string;
        certificatesTitle: string;
        viewAllCertificates: string;
    };
    work: {
        eyebrow: string;
        title: string;
        titleAccent: string;
        subtitle: string;
        viewAll: string;
        viewProject: string;
        liveDemo: string;
        sourceCode: string;
        prev: string;
        next: string;
        statusPublished: string;
        statusConcept: string;
        statusInProgress: string;
        backToWork: string;
        gallery: string;
        techStack: string;
        overview: string;
        year: string;
        client: string;
        category: string;
    };
    articles: {
        eyebrow: string;
        title: string;
        subtitle: string;
        viewAll: string;
        readMore: string;
        minRead: string;
        backToArticles: string;
        publishedOn: string;
        allCategories: string;
        noArticles: string;
        byAuthor: string;
    };
    certificates: {
        eyebrow: string;
        title: string;
        subtitle: string;
        backHome: string;
        viewCredential: string;
        issuedBy: string;
        issuedOn: string;
        expiresOn: string;
        credentialId: string;
        verifiedBadge: string;
    };
    testimonials: {
        eyebrow: string;
        title: string;
        titleAccent: string;
        subtitle: string;
        verified: string;
        prev: string;
        next: string;
    };
    team: {
        eyebrow: string;
        title: string;
        titleAccent: string;
        subtitle: string;
    };
    contact: {
        eyebrow: string;
        title: string;
        titleAccent: string;
        subtitle: string;
        emailLabel: string;
        phoneLabel: string;
        locationLabel: string;
        hoursLabel: string;
        formTitle: string;
        formSubtitle: string;
        nameLabel: string;
        namePlaceholder: string;
        emailFieldLabel: string;
        emailPlaceholder: string;
        subjectLabel: string;
        subjectPlaceholder: string;
        messageLabel: string;
        messagePlaceholder: string;
        sendButton: string;
        sendingButton: string;
        successTitle: string;
        successMessage: string;
        errorMessage: string;
        validationRequired: string;
        validationEmail: string;
        validationMinLength: string;
        sendAnother: string;
    };
    footer: {
        ctaHeadline: string;
        ctaButton: string;
        brandDescription: string;
        navigationTitle: string;
        socialsTitle: string;
        builtBy: string;
        backToTop: string;
        rightsReserved: string;
    };
    common: {
        loading: string;
        notFound: string;
        notFoundDescription: string;
        backHome: string;
        featured: string;
        all: string;
    };
    admin: {
        title: string;
        subtitle: string;
        backToSite: string;
        resetSeed: string;
        resetConfirm: string;
        searchPlaceholder: string;
        savedToast: string;
        tabs: {
            overview: string;
            projects: string;
            articles: string;
            certificates: string;
            testimonials: string;
            team: string;
            skills: string;
            messages: string;
            settings: string;
            activity: string;
        };
        actions: {
            create: string;
            edit: string;
            save: string;
            cancel: string;
            delete: string;
            publish: string;
            unpublish: string;
            confirmDelete: string;
            markRead: string;
            markReplied: string;
            archive: string;
        };
        status: {
            published: string;
            draft: string;
            concept: string;
            'in-progress': string;
            new: string;
            read: string;
            replied: string;
            archived: string;
            spam: string;
        };
        emptyState: string;
    };
}

export const translations: Record<Locale, TranslationDictionary> = {
    en: {
        nav: {
            home: 'Home',
            work: 'Work',
            articles: 'Article',
            about: 'About',
            certificates: 'Certificates',
            contactMe: 'Contact Me',
            admin: 'Admin',
            openMenu: 'Open navigation menu',
            closeMenu: 'Close navigation menu',
            switchLanguage: 'Switch language',
        },
        hero: {
            scrollDown: 'Scroll to explore',
            viewWork: 'View My Work',
            contactMe: 'Contact Me',
            skillsCardTitle: 'Core Stack',
            projectsCardTitle: 'Popular Projects',
            innovativeTitle: 'Innovative Solutions',
            innovativeSubtitle: 'Clean architecture, interactive motion & tailored UX.',
        },
        about: {
            eyebrow: 'A little about what we do',
            title: 'Turning ideas into digital experiences.',
            capabilitiesTitle: 'Capabilities',
            techStackTitle: 'Tech Stack',
            certificatesTitle: 'Selected Credentials',
            viewAllCertificates: 'View All Certificates',
        },
        work: {
            eyebrow: 'Popular Portfolio',
            title: 'Selected Projects from',
            titleAccent: 'My Journey.',
            subtitle:
                'A curated collection of work across web engineering, product design, and creative digital experiences.',
            viewAll: 'View All Projects',
            viewProject: 'View Case Study',
            liveDemo: 'Live Preview',
            sourceCode: 'Source Code',
            prev: 'Previous project',
            next: 'Next project',
            statusPublished: 'Shipped',
            statusConcept: 'Concept',
            statusInProgress: 'In Progress',
            backToWork: 'Back to Portfolio',
            gallery: 'Visual Gallery',
            techStack: 'Technologies Used',
            overview: 'Project Overview',
            year: 'Year',
            client: 'Client',
            category: 'Category',
        },
        articles: {
            eyebrow: 'Notes & Insights',
            title: 'Ideas worth sharing.',
            subtitle: 'Engineering notes, UI/UX breakdowns, and lessons learned while building modern web products.',
            viewAll: 'View All Articles',
            readMore: 'Read Article',
            minRead: 'min read',
            backToArticles: 'Back to Articles',
            publishedOn: 'Published on',
            allCategories: 'All',
            noArticles: 'No published articles yet.',
            byAuthor: 'By',
        },
        certificates: {
            eyebrow: 'Credentials & Recognition',
            title: 'Verified Certificates.',
            subtitle:
                'Continuous learning and formal certifications across frontend engineering, product design, and cloud systems.',
            backHome: 'Back to Home',
            viewCredential: 'Verify Credential',
            issuedBy: 'Issued by',
            issuedOn: 'Issued',
            expiresOn: 'Expires',
            credentialId: 'Credential ID',
            verifiedBadge: 'Verified',
        },
        testimonials: {
            eyebrow: 'Testimonials',
            title: 'What People Say About',
            titleAccent: 'Our Work.',
            subtitle: 'Real feedback from clients and collaborators we have partnered with.',
            verified: 'Verified',
            prev: 'Previous testimonial',
            next: 'Next testimonial',
        },
        team: {
            eyebrow: 'Our Team',
            title: 'Meet Our',
            titleAccent: 'Team.',
            subtitle:
                'Two builders combining engineering precision and editorial craft to create memorable digital products.',
        },
        contact: {
            eyebrow: 'Get In Touch',
            title: 'Contact Us.',
            titleAccent: "Let's Talk!",
            subtitle:
                'Have a project in mind, a collaboration idea, or just want to say hello? We would love to hear from you.',
            emailLabel: 'Email',
            phoneLabel: 'WhatsApp / Phone',
            locationLabel: 'Location',
            hoursLabel: 'Working Hours',
            formTitle: 'Send a Message',
            formSubtitle: 'Tell us about your timeline, goals, or product idea.',
            nameLabel: 'Name',
            namePlaceholder: 'Your full name',
            emailFieldLabel: 'Email',
            emailPlaceholder: 'you@company.com',
            subjectLabel: 'Subject',
            subjectPlaceholder: 'Project inquiry, collaboration, etc.',
            messageLabel: 'Message',
            messagePlaceholder: 'Share a bit about what you are building...',
            sendButton: 'Send Message',
            sendingButton: 'Sending...',
            successTitle: 'Message Sent!',
            successMessage: 'Thank you for reaching out. Your message has been received and we will respond shortly.',
            errorMessage: 'Something went wrong while sending your message. Please try again.',
            validationRequired: 'This field is required.',
            validationEmail: 'Please enter a valid email address.',
            validationMinLength: 'Please provide a few more details.',
            sendAnother: 'Send another message',
        },
        footer: {
            ctaHeadline: "Have an idea? Let's build something meaningful.",
            ctaButton: 'Start a Project',
            brandDescription:
                'Creative web development studio crafting fast, expressive, and human-centered digital experiences.',
            navigationTitle: 'Navigation',
            socialsTitle: 'Connect',
            builtBy: 'Designed & built by Fills Code',
            backToTop: 'Back to top',
            rightsReserved: 'All rights reserved.',
        },
        common: {
            loading: 'Loading...',
            notFound: 'Page not found',
            notFoundDescription: 'The page or item you are looking for could not be found.',
            backHome: 'Back to Home',
            featured: 'Featured',
            all: 'All',
        },
        admin: {
            title: 'Fills Code Studio Admin',
            subtitle: 'Manage projects, articles, credentials, team profiles, and incoming messages.',
            backToSite: 'View Live Site',
            resetSeed: 'Reset Demo Data',
            resetConfirm: 'Reset all local changes back to the initial Fills Code seed data?',
            searchPlaceholder: 'Search items...',
            savedToast: 'Changes saved locally.',
            tabs: {
                overview: 'Overview',
                projects: 'Projects',
                articles: 'Articles',
                certificates: 'Certificates',
                testimonials: 'Testimonials',
                team: 'Team',
                skills: 'Skills',
                messages: 'Inbox',
                settings: 'Settings',
                activity: 'Activity Log',
            },
            actions: {
                create: 'Create New',
                edit: 'Edit',
                save: 'Save Changes',
                cancel: 'Cancel',
                delete: 'Delete',
                publish: 'Publish',
                unpublish: 'Set Draft',
                confirmDelete: 'Are you sure you want to delete this item?',
                markRead: 'Mark Read',
                markReplied: 'Mark Replied',
                archive: 'Archive',
            },
            status: {
                published: 'Published',
                draft: 'Draft',
                concept: 'Concept',
                'in-progress': 'In Progress',
                new: 'New',
                read: 'Read',
                replied: 'Replied',
                archived: 'Archived',
                spam: 'Spam',
            },
            emptyState: 'No items found.',
        },
    },
    id: {
        nav: {
            home: 'Beranda',
            work: 'Karya',
            articles: 'Artikel',
            about: 'Tentang',
            certificates: 'Sertifikat',
            contactMe: 'Hubungi Kami',
            admin: 'Admin',
            openMenu: 'Buka menu navigasi',
            closeMenu: 'Tutup menu navigasi',
            switchLanguage: 'Ganti bahasa',
        },
        hero: {
            scrollDown: 'Gulir untuk menjelajah',
            viewWork: 'Lihat Karya',
            contactMe: 'Hubungi Kami',
            skillsCardTitle: 'Stack Utama',
            projectsCardTitle: 'Proyek Unggulan',
            innovativeTitle: 'Solusi Inovatif',
            innovativeSubtitle: 'Arsitektur rapi, motion interaktif & UX yang terukur.',
        },
        about: {
            eyebrow: 'Sekilas tentang apa yang kami kerjakan',
            title: 'Mengubah ide menjadi pengalaman digital.',
            capabilitiesTitle: 'Kapabilitas',
            techStackTitle: 'Teknologi',
            certificatesTitle: 'Sertifikasi Pilihan',
            viewAllCertificates: 'Lihat Semua Sertifikat',
        },
        work: {
            eyebrow: 'Portofolio Pilihan',
            title: 'Proyek Terpilih dari',
            titleAccent: 'Perjalanan Kami.',
            subtitle: 'Kumpulan karya pilihan di bidang pengembangan web, desain produk, dan inovasi digital kreatif.',
            viewAll: 'Lihat Semua Proyek',
            viewProject: 'Lihat Studi Kasus',
            liveDemo: 'Pratinjau Langsung',
            sourceCode: 'Kode Sumber',
            prev: 'Proyek sebelumnya',
            next: 'Proyek berikutnya',
            statusPublished: 'Rilis',
            statusConcept: 'Konsep',
            statusInProgress: 'Dalam Proses',
            backToWork: 'Kembali ke Portofolio',
            gallery: 'Galeri Visual',
            techStack: 'Teknologi yang Digunakan',
            overview: 'Ringkasan Proyek',
            year: 'Tahun',
            client: 'Klien',
            category: 'Kategori',
        },
        articles: {
            eyebrow: 'Catatan & Wawasan',
            title: 'Gagasan yang layak dibagikan.',
            subtitle:
                'Catatan rekayasa perangkat lunak, bedah UI/UX, dan pembelajaran saat membangun produk web modern.',
            viewAll: 'Lihat Semua Artikel',
            readMore: 'Baca Artikel',
            minRead: 'mnt baca',
            backToArticles: 'Kembali ke Artikel',
            publishedOn: 'Diterbitkan pada',
            allCategories: 'Semua',
            noArticles: 'Belum ada artikel yang diterbitkan.',
            byAuthor: 'Oleh',
        },
        certificates: {
            eyebrow: 'Kredensial & Pencapaian',
            title: 'Sertifikat Terverifikasi.',
            subtitle:
                'Pembelajaran berkelanjutan dan sertifikasi resmi di bidang frontend engineering, desain produk, dan arsitektur cloud.',
            backHome: 'Kembali ke Beranda',
            viewCredential: 'Verifikasi Kredensial',
            issuedBy: 'Diterbitkan oleh',
            issuedOn: 'Tanggal terbit',
            expiresOn: 'Berlaku hingga',
            credentialId: 'ID Kredensial',
            verifiedBadge: 'Terverifikasi',
        },
        testimonials: {
            eyebrow: 'Testimoni',
            title: 'Kata Mereka Tentang',
            titleAccent: 'Karya Kami.',
            subtitle: 'Umpan balik nyata dari klien dan kolaborator yang pernah bekerja bersama kami.',
            verified: 'Terverifikasi',
            prev: 'Testimoni sebelumnya',
            next: 'Testimoni berikutnya',
        },
        team: {
            eyebrow: 'Tim Kami',
            title: 'Kenali',
            titleAccent: 'Tim Kami.',
            subtitle:
                'Dua kreator yang memadukan ketelitian engineering dan kepekaan desain editorial untuk menghadirkan produk digital berkesan.',
        },
        contact: {
            eyebrow: 'Mari Terhubung',
            title: 'Hubungi Kami.',
            titleAccent: 'Mari Berdiskusi!',
            subtitle:
                'Punya rencana proyek, ide kolaborasi, atau sekadar ingin menyapa? Kami senang mendengar kabar dari Anda.',
            emailLabel: 'Email',
            phoneLabel: 'WhatsApp / Telepon',
            locationLabel: 'Lokasi',
            hoursLabel: 'Jam Kerja',
            formTitle: 'Kirim Pesan',
            formSubtitle: 'Ceritakan kebutuhan, target waktu, atau ide produk Anda.',
            nameLabel: 'Nama',
            namePlaceholder: 'Nama lengkap Anda',
            emailFieldLabel: 'Email',
            emailPlaceholder: 'anda@perusahaan.com',
            subjectLabel: 'Subjek',
            subjectPlaceholder: 'Pertanyaan proyek, kolaborasi, dll.',
            messageLabel: 'Pesan',
            messagePlaceholder: 'Ceritakan sedikit tentang apa yang ingin Anda bangun...',
            sendButton: 'Kirim Pesan',
            sendingButton: 'Mengirim...',
            successTitle: 'Pesan Terkirim!',
            successMessage:
                'Terima kasih telah menghubungi kami. Pesan Anda telah diterima dan akan segera kami balas.',
            errorMessage: 'Terjadi kesalahan saat mengirim pesan. Silakan coba lagi.',
            validationRequired: 'Kolom ini wajib diisi.',
            validationEmail: 'Masukkan alamat email yang valid.',
            validationMinLength: 'Mohon berikan detail yang sedikit lebih lengkap.',
            sendAnother: 'Kirim pesan lain',
        },
        footer: {
            ctaHeadline: 'Punya ide? Mari bangun sesuatu yang bermakna.',
            ctaButton: 'Mulai Proyek',
            brandDescription:
                'Studio pengembangan web kreatif yang merancang pengalaman digital cepat, ekspresif, dan berfokus pada pengguna.',
            navigationTitle: 'Navigasi',
            socialsTitle: 'Terhubung',
            builtBy: 'Dirancang & dibangun oleh Fills Code',
            backToTop: 'Kembali ke atas',
            rightsReserved: 'Hak cipta dilindungi.',
        },
        common: {
            loading: 'Memuat...',
            notFound: 'Halaman tidak ditemukan',
            notFoundDescription: 'Halaman atau item yang Anda cari tidak tersedia.',
            backHome: 'Kembali ke Beranda',
            featured: 'Unggulan',
            all: 'Semua',
        },
        admin: {
            title: 'Admin Studio Fills Code',
            subtitle: 'Kelola proyek, artikel, sertifikat, profil tim, dan pesan masuk.',
            backToSite: 'Lihat Situs Publik',
            resetSeed: 'Reset Data Awal',
            resetConfirm: 'Kembalikan seluruh perubahan lokal ke data awal Fills Code?',
            searchPlaceholder: 'Cari item...',
            savedToast: 'Perubahan tersimpan secara lokal.',
            tabs: {
                overview: 'Ringkasan',
                projects: 'Proyek',
                articles: 'Artikel',
                certificates: 'Sertifikat',
                testimonials: 'Testimoni',
                team: 'Tim',
                skills: 'Keahlian',
                messages: 'Kotak Masuk',
                settings: 'Pengaturan',
                activity: 'Log Aktivitas',
            },
            actions: {
                create: 'Tambah Baru',
                edit: 'Ubah',
                save: 'Simpan Perubahan',
                cancel: 'Batal',
                delete: 'Hapus',
                publish: 'Terbitkan',
                unpublish: 'Jadikan Draf',
                confirmDelete: 'Apakah Anda yakin ingin menghapus item ini?',
                markRead: 'Tandai Dibaca',
                markReplied: 'Tandai Dibalas',
                archive: 'Arsipkan',
            },
            status: {
                published: 'Terbit',
                draft: 'Draf',
                concept: 'Konsep',
                'in-progress': 'Dalam Proses',
                new: 'Baru',
                read: 'Dibaca',
                replied: 'Dibalas',
                archived: 'Diarsipkan',
                spam: 'Spam',
            },
            emptyState: 'Tidak ada data ditemukan.',
        },
    },
};

export function getDictionary(locale: Locale): TranslationDictionary {
    return translations[locale] ?? translations.en;
}
