use laravel::db::{self, col, seeder};
use laravel::model::create;
use serde_json::json;

use crate::models::User;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user_exists = db::table("users")
        .filter(col("email").eq("test@example.com"))
        .exists()
        .await?;

    if !user_exists {
        create!(User::factory() {
            name: "Test User",
            email: "test@example.com",
        })
        .await?;
    }

    seed_portfolio_tables().await?;

    Ok(())
}

pub async fn seed_portfolio_tables() -> laravel::Result<()> {
    // 1. Projects
    db::table("projects")
        .update_or_insert(
            db::values! { external_id: "proj-duitai" },
            db::values! {
                slug_en: "duitai-personal-finance",
                slug_id: "duitai-asisten-keuangan",
                title_en: "DuitAI — AI Personal Finance Assistant",
                title_id: "DuitAI — Asisten Keuangan Pribadi AI",
                category_en: "Product Design & AI",
                category_id: "Desain Produk & AI",
                summary_en: "Intelligent expense tracking, receipt parsing, and conversational cash-flow insights built for everyday clarity.",
                summary_id: "Pencatatan pengeluaran cerdas, pembacaan struk otomatis, dan analisis arus kas berbasis percakapan.",
                description_en: "## Overview\nDuitAI reimagines personal finance by turning natural-language chat and receipt photos into structured budgets and actionable forecasts.",
                description_id: "## Ringkasan\nDuitAI merancang ulang pengelolaan keuangan pribadi dengan mengubah pesan chat alami dan foto struk menjadi anggaran terstruktur.",
                cover: "/assets/porto/Thumbnail_03_DuitAI.jpg",
                gallery_json: "[\"/assets/porto/Thumbnail_03_DuitAI.jpg\"]",
                tech_tags_json: "[\"React\",\"TypeScript\",\"Tailwind CSS\",\"AI Integration\",\"UI/UX\"]",
                demo_url: Some("https://fillscode.tech/projects/duitai"),
                repo_url: None::<&str>,
                status: "published",
                featured: true,
                sort_order: 1,
                year: Some("2025"),
                client: Some("Internal Product"),
                metrics_en: Some("40% faster expense logging"),
                metrics_id: Some("40% lebih cepat mencatat pengeluaran"),
            },
        )
        .await?;

    db::table("projects")
        .update_or_insert(
            db::values! { external_id: "proj-wonolopo" },
            db::values! {
                slug_en: "portal-kelurahan-wonolopo",
                slug_id: "portal-kelurahan-wonolopo-id",
                title_en: "Portal Kelurahan Wonolopo",
                title_id: "Portal Kelurahan Wonolopo",
                category_en: "Web Development & Civic Tech",
                category_id: "Pengembangan Web & Layanan Publik",
                summary_en: "Modern civic portal streamlining administrative guides, community news, and public transparency for Wonolopo.",
                summary_id: "Portal layanan warga modern untuk informasi administrasi, berita komunitas, dan transparansi publik Kelurahan Wonolopo.",
                description_en: "## Overview\nBuilt to modernize local government communication in Semarang, Portal Kelurahan Wonolopo organizes public services and neighborhood announcements.",
                description_id: "## Ringkasan\nDibangun untuk memodernisasi komunikasi layanan publik di Semarang, Portal Kelurahan Wonolopo merangkum panduan administrasi dan kabar warga.",
                cover: "/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg",
                gallery_json: "[\"/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg\"]",
                tech_tags_json: "[\"React\",\"TypeScript\",\"Tailwind CSS\",\"Accessibility\",\"SEO\"]",
                demo_url: None::<&str>,
                repo_url: None::<&str>,
                status: "published",
                featured: true,
                sort_order: 2,
                year: Some("2025"),
                client: Some("Kelurahan Wonolopo"),
                metrics_en: Some("99 Lighthouse accessibility"),
                metrics_id: Some("Skor aksesibilitas Lighthouse 99"),
            },
        )
        .await?;

    // 2. Articles
    db::table("articles")
        .update_or_insert(
            db::values! { external_id: "art-rust-laravel" },
            db::values! {
                slug_en: "high-contrast-editorial-web-architecture",
                slug_id: "arsitektur-web-editorial-kontras-tinggi",
                title_en: "Designing High-Contrast Editorial Interfaces with Rust & React",
                title_id: "Merancang Antarmuka Editorial Kontras Tinggi dengan Rust & React",
                excerpt_en: "How we pair tactile typography, disciplined motion tokens, and type-safe APIs for fast studio websites.",
                excerpt_id: "Bagaimana kami memadukan tipografi taktil, token gerak yang disiplin, dan API aman-tipe untuk situs studio yang cepat.",
                body_en: "## Why Editorial Precision Matters\nGreat digital products balance clarity with atmosphere. By pairing Rust backend reliability with structured React state, teams ship resilient experiences.",
                body_id: "## Mengapa Presisi Editorial Penting\nProduk digital yang baik menyeimbangkan kejelasan dan atmosfer. Dengan backend Rust yang andal dan React terstruktur, tim merilis pengalaman yang tangguh.",
                cover: "/assets/porto/Thumbnail_03_DuitAI.jpg",
                category_en: "Engineering",
                category_id: "Rekayasa",
                tags_json: "[\"Rust\",\"React\",\"Design Systems\"]",
                reading_time_min: 6,
                status: "published",
                published_at: "2025-02-15",
                author: "Fills",
            },
        )
        .await?;

    // 3. Certificates
    db::table("certificates")
        .update_or_insert(
            db::values! { external_id: "cert-aws-cloud" },
            db::values! {
                title_en: "AWS Certified Cloud Practitioner",
                title_id: "AWS Certified Cloud Practitioner",
                issuer: "Amazon Web Services",
                issued_at: "2024-09-01",
                expires_at: Some("2027-09-01"),
                credential_id: Some("AWS-CCP-2024-FILLS"),
                credential_url: Some("https://aws.amazon.com/verification"),
                image: "/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg",
                description_en: Some("Foundational cloud architecture, security, and deployment competency on AWS."),
                description_id: Some("Kompetensi dasar arsitektur cloud, keamanan, dan deployment di AWS."),
                featured: true,
                sort_order: 1,
            },
        )
        .await?;

    // 4. Testimonials
    db::table("testimonials")
        .update_or_insert(
            db::values! { external_id: "test-wonolopo" },
            db::values! {
                name: "Budi Santoso",
                role_en: "Community Coordinator",
                role_id: "Koordinator Komunitas",
                company: Some("Kelurahan Wonolopo"),
                quote_en: "Fills Code delivered a fast, accessible civic portal that our residents actually enjoy using every day.",
                quote_id: "Fills Code menghadirkan portal warga yang cepat dan mudah diakses sehingga benar-benar nyaman digunakan sehari-hari.",
                avatar: None::<&str>,
                rating: 5,
                verified: true,
                consent_given: true,
                status: "published",
            },
        )
        .await?;

    // 5. Team Members
    db::table("team_members")
        .update_or_insert(
            db::values! { member_key: "fills" },
            db::values! {
                name: "Fills",
                role_en: "Lead Full-Stack Engineer & Architect",
                role_id: "Lead Full-Stack Engineer & Arsitek",
                bio_en: "Specializes in systems architecture, Rust/TypeScript backends, and high-craft web applications.",
                bio_id: "Berfokus pada arsitektur sistem, backend Rust/TypeScript, dan aplikasi web berpresisi tinggi.",
                portrait: "/assets/image/fills.webp",
                socials_json: "[{\"label\":\"GitHub\",\"href\":\"https://github.com/malaFillatunnida\"},{\"label\":\"Instagram\",\"href\":\"https://instagram.com/fills_code\"},{\"label\":\"Facebook\",\"href\":\"https://facebook.com/fillscode\"}]",
                specialties_json: Some("[\"Rust\",\"TypeScript\",\"React\",\"MySQL\"]"),
                sort_order: 1,
            },
        )
        .await?;

    db::table("team_members")
        .update_or_insert(
            db::values! { member_key: "saxs" },
            db::values! {
                name: "Saxs",
                role_en: "Product Designer & Creative Technologist",
                role_id: "Desainer Produk & Teknolog Kreatif",
                bio_en: "Crafts editorial interfaces, design systems, and tactile motion choreography.",
                bio_id: "Merancang antarmuka editorial, sistem desain, dan koreografi gerak yang halus.",
                portrait: "/assets/image/saxs.webp",
                socials_json: "[{\"label\":\"GitHub\",\"href\":\"https://github.com/malaFillatunnida\"},{\"label\":\"Instagram\",\"href\":\"https://instagram.com/fills_code\"},{\"label\":\"Facebook\",\"href\":\"https://facebook.com/fillscode\"}]",
                specialties_json: Some("[\"UI/UX\",\"Design Systems\",\"Motion\",\"Branding\"]"),
                sort_order: 2,
            },
        )
        .await?;

    // 6. Skill Groups
    db::table("skill_groups")
        .update_or_insert(
            db::values! { external_id: "sg-frontend" },
            db::values! {
                title_en: "Frontend & Interactive Craft",
                title_id: "Frontend & Interaktivitas",
                description_en: "Type-safe interfaces with crisp motion and responsive layout discipline.",
                description_id: "Antarmuka aman-tipe dengan gerak presisi dan tata letak responsif.",
                icon: "Layout",
                skills_json: "[{\"name\":\"React\",\"showInHero\":true},{\"name\":\"TypeScript\",\"showInHero\":true},{\"name\":\"Tailwind CSS\",\"showInHero\":true}]",
                show_in_hero: true,
                show_in_about: true,
                sort_order: 1,
            },
        )
        .await?;

    db::table("skill_groups")
        .update_or_insert(
            db::values! { external_id: "sg-backend" },
            db::values! {
                title_en: "Backend & Data Systems",
                title_id: "Backend & Sistem Data",
                description_en: "High-throughput APIs, relational modeling, and reliable cloud deployments.",
                description_id: "API berkecepatan tinggi, pemodelan relasional, dan deployment cloud yang andal.",
                icon: "Server",
                skills_json: "[{\"name\":\"Rust\",\"showInHero\":true},{\"name\":\"Laravel Rust\",\"showInHero\":true},{\"name\":\"MySQL\",\"showInHero\":false}]",
                show_in_hero: true,
                show_in_about: true,
                sort_order: 2,
            },
        )
        .await?;

    // 7. Contact Messages
    db::table("contact_messages")
        .update_or_insert(
            db::values! { external_id: "msg-seed-001" },
            db::values! {
                name: "Nadia Pratama",
                email: "nadia@example.com",
                subject: "Product Redesign Inquiry",
                message: "Hi Fills Code team, we are looking to redesign our fintech web platform next quarter.",
                locale: "en",
                status: "new",
                internal_note: None::<&str>,
            },
        )
        .await?;

    // 8. Portfolio Snapshots
    let snapshot_payload = json!({
        "projects": [
            {
                "id": "proj-duitai",
                "slug": { "en": "duitai-personal-finance", "id": "duitai-asisten-keuangan" },
                "title": { "en": "DuitAI — AI Personal Finance Assistant", "id": "DuitAI — Asisten Keuangan Pribadi AI" },
                "category": { "en": "Product Design & AI", "id": "Desain Produk & AI" },
                "summary": {
                    "en": "Intelligent expense tracking, receipt parsing, and conversational cash-flow insights built for everyday clarity.",
                    "id": "Pencatatan pengeluaran cerdas, pembacaan struk otomatis, dan analisis arus kas berbasis percakapan."
                },
                "description": {
                    "en": "## Overview\nDuitAI reimagines personal finance by turning natural-language chat and receipt photos into structured budgets and actionable forecasts.",
                    "id": "## Ringkasan\nDuitAI merancang ulang pengelolaan keuangan pribadi dengan mengubah pesan chat alami dan foto struk menjadi anggaran terstruktur."
                },
                "cover": "/assets/porto/Thumbnail_03_DuitAI.jpg",
                "gallery": ["/assets/porto/Thumbnail_03_DuitAI.jpg"],
                "tags": ["React", "TypeScript", "Tailwind CSS", "AI Integration", "UI/UX"],
                "href": "https://fillscode.tech/projects/duitai",
                "status": "published",
                "featured": true,
                "order": 1,
                "year": "2025",
                "client": "Internal Product"
            },
            {
                "id": "proj-wonolopo",
                "slug": { "en": "portal-kelurahan-wonolopo", "id": "portal-kelurahan-wonolopo-id" },
                "title": { "en": "Portal Kelurahan Wonolopo", "id": "Portal Kelurahan Wonolopo" },
                "category": { "en": "Web Development & Civic Tech", "id": "Pengembangan Web & Layanan Publik" },
                "summary": {
                    "en": "Modern civic portal streamlining administrative guides, community news, and public transparency for Wonolopo.",
                    "id": "Portal layanan warga modern untuk informasi administrasi, berita komunitas, dan transparansi publik Kelurahan Wonolopo."
                },
                "description": {
                    "en": "## Overview\nBuilt to modernize local government communication in Semarang, Portal Kelurahan Wonolopo organizes public services and neighborhood announcements.",
                    "id": "## Ringkasan\nDibangun untuk memodernisasi komunikasi layanan publik di Semarang, Portal Kelurahan Wonolopo merangkum panduan administrasi dan kabar warga."
                },
                "cover": "/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg",
                "gallery": ["/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg"],
                "tags": ["React", "TypeScript", "Tailwind CSS", "Accessibility", "SEO"],
                "status": "published",
                "featured": true,
                "order": 2,
                "year": "2025",
                "client": "Kelurahan Wonolopo"
            }
        ],
        "articles": [
            {
                "id": "art-rust-laravel",
                "slug": { "en": "high-contrast-editorial-web-architecture", "id": "arsitektur-web-editorial-kontras-tinggi" },
                "title": {
                    "en": "Designing High-Contrast Editorial Interfaces with Rust & React",
                    "id": "Merancang Antarmuka Editorial Kontras Tinggi dengan Rust & React"
                },
                "excerpt": {
                    "en": "How we pair tactile typography, disciplined motion tokens, and type-safe APIs for fast studio websites.",
                    "id": "Bagaimana kami memadukan tipografi taktil, token gerak yang disiplin, dan API aman-tipe untuk situs studio yang cepat."
                },
                "content": {
                    "en": "## Why Editorial Precision Matters\nGreat digital products balance clarity with atmosphere.",
                    "id": "## Mengapa Presisi Editorial Penting\nProduk digital yang baik menyeimbangkan kejelasan dan atmosfer."
                },
                "cover": "/assets/porto/Thumbnail_03_DuitAI.jpg",
                "category": { "en": "Engineering", "id": "Rekayasa" },
                "tags": ["Rust", "React", "Design Systems"],
                "status": "published",
                "publishedAt": "2025-02-15",
                "readingTimeMinutes": 6,
                "author": "Fills"
            }
        ],
        "certificates": [
            {
                "id": "cert-aws-cloud",
                "title": { "en": "AWS Certified Cloud Practitioner", "id": "AWS Certified Cloud Practitioner" },
                "issuer": "Amazon Web Services",
                "issuedAt": "2024-09-01",
                "expiresAt": "2027-09-01",
                "credentialId": "AWS-CCP-2024-FILLS",
                "credentialUrl": "https://aws.amazon.com/verification",
                "image": "/assets/porto/Thumbnail_01_Portal_Kelurahan_Wonolopo.jpg",
                "featured": true,
                "order": 1
            }
        ],
        "testimonials": [
            {
                "id": "test-wonolopo",
                "quote": {
                    "en": "Fills Code delivered a fast, accessible civic portal that our residents actually enjoy using every day.",
                    "id": "Fills Code menghadirkan portal warga yang cepat dan mudah diakses sehingga benar-benar nyaman digunakan sehari-hari."
                },
                "name": "Budi Santoso",
                "role": { "en": "Community Coordinator", "id": "Koordinator Komunitas" },
                "company": "Kelurahan Wonolopo",
                "rating": 5,
                "verified": true,
                "consentGiven": true,
                "status": "published"
            }
        ],
        "team": [
            {
                "id": "fills",
                "name": "Fills",
                "role": { "en": "Lead Full-Stack Engineer & Architect", "id": "Lead Full-Stack Engineer & Arsitek" },
                "bio": {
                    "en": "Specializes in systems architecture, Rust/TypeScript backends, and high-craft web applications.",
                    "id": "Berfokus pada arsitektur sistem, backend Rust/TypeScript, dan aplikasi web berpresisi tinggi."
                },
                "portrait": "/assets/image/fills.webp",
                "socials": [{ "label": "GitHub", "href": "https://github.com/malaFillatunnida" }, { "label": "Instagram", "href": "https://instagram.com/fills_code" }, { "label": "Facebook", "href": "https://facebook.com/fillscode" }],
                "specialties": ["Rust", "TypeScript", "React", "MySQL"]
            },
            {
                "id": "saxs",
                "name": "Saxs",
                "role": { "en": "Product Designer & Creative Technologist", "id": "Desainer Produk & Teknolog Kreatif" },
                "bio": {
                    "en": "Crafts editorial interfaces, design systems, and tactile motion choreography.",
                    "id": "Merancang antarmuka editorial, sistem desain, dan koreografi gerak yang halus."
                },
                "portrait": "/assets/image/saxs.webp",
                "socials": [{ "label": "GitHub", "href": "https://github.com/malaFillatunnida" }, { "label": "Instagram", "href": "https://instagram.com/fills_code" }, { "label": "Facebook", "href": "https://facebook.com/fillscode" }],
                "specialties": ["UI/UX", "Design Systems", "Motion", "Branding"]
            }
        ],
        "skillGroups": [
            {
                "id": "sg-frontend",
                "title": { "en": "Frontend & Interactive Craft", "id": "Frontend & Interaktivitas" },
                "description": {
                    "en": "Type-safe interfaces with crisp motion and responsive layout discipline.",
                    "id": "Antarmuka aman-tipe dengan gerak presisi dan tata letak responsif."
                },
                "icon": "Layout",
                "skills": [
                    { "name": "React", "showInHero": true },
                    { "name": "TypeScript", "showInHero": true },
                    { "name": "Tailwind CSS", "showInHero": true }
                ],
                "order": 1
            },
            {
                "id": "sg-backend",
                "title": { "en": "Backend & Data Systems", "id": "Backend & Sistem Data" },
                "description": {
                    "en": "High-throughput APIs, relational modeling, and reliable cloud deployments.",
                    "id": "API berkecepatan tinggi, pemodelan relasional, dan deployment cloud yang andal."
                },
                "icon": "Server",
                "skills": [
                    { "name": "Rust", "showInHero": true },
                    { "name": "Laravel Rust", "showInHero": true },
                    { "name": "MySQL", "showInHero": false }
                ],
                "order": 2
            }
        ]
    });

    let snapshot_str = serde_json::to_string(&snapshot_payload)
        .map_err(|e| laravel::Error::msg(format!("failed to serialize seed snapshot: {e}")))?;

    db::table("portfolio_snapshots")
        .update_or_insert(
            db::values! { snapshot_key: "public" },
            db::values! { payload_json: snapshot_str.as_str() },
        )
        .await?;

    // 9. Activity Logs
    let has_seed_log = db::table("activity_logs")
        .filter(col("entity").eq("portfolio_snapshot"))
        .filter(col("action").eq("seed"))
        .exists()
        .await?;

    if !has_seed_log {
        db::table("activity_logs")
            .insert(db::values! {
                actor: "System",
                action: "seed",
                entity: "portfolio_snapshot",
                entity_id: "public",
                summary: "Seeded initial portfolio database tables and public snapshot",
            })
            .await?;
    }

    Ok(())
}
