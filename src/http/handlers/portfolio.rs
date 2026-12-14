use std::collections::{HashMap, HashSet, VecDeque};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};

use laravel::db::{self, col};
use laravel::http::{HeaderMap, Response};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::Validate;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

const DEFAULT_DEV_ADMIN_TOKEN: &str = "fillscode-dev-admin-token";
const DEFAULT_DEV_ADMIN_EMAIL: &str = "admin@fillscode.tech";
const DEFAULT_DEV_ADMIN_PASSWORD: &str = "fillscode-admin";
const CONTACT_RATE_LIMIT_MAX: usize = 5;
const CONTACT_RATE_LIMIT_WINDOW: Duration = Duration::from_secs(60);
const VALID_MESSAGE_STATUSES: [&str; 5] = ["new", "read", "replied", "archived", "spam"];

#[derive(Clone, Debug, Serialize)]
struct AdminUser {
    email: String,
    name: String,
    role: String,
}

static ADMIN_SESSIONS: OnceLock<Mutex<HashMap<String, AdminUser>>> = OnceLock::new();
static PENDING_TOTP_SESSIONS: OnceLock<Mutex<HashMap<String, (AdminUser, Instant)>>> =
    OnceLock::new();
static CONTACT_RATE_LIMITS: OnceLock<Mutex<HashMap<String, VecDeque<Instant>>>> = OnceLock::new();
static ADMIN_AUTH_RATE_LIMITS: OnceLock<Mutex<HashMap<String, VecDeque<Instant>>>> = OnceLock::new();
const ADMIN_AUTH_RATE_LIMIT_MAX: usize = 10;
const PENDING_TOTP_TTL: Duration = Duration::from_secs(300);

pub async fn home() -> Page {
    inertia::render("Welcome", props! { laravelVersion => laravel::VERSION })
}

#[derive(Debug, Deserialize, Validate)]
pub struct ContactRequest {
    pub name: String,
    pub email: String,
    #[serde(default)]
    pub subject: String,
    pub message: String,
    #[serde(default)]
    pub honeypot: String,
    #[serde(default = "default_locale")]
    pub locale: String,
}

#[derive(Debug, Deserialize, Validate)]
pub struct UpdateMessageRequest {
    pub status: Option<String>,
    #[serde(default, alias = "internalNote")]
    pub internal_note: Option<String>,
}

#[derive(Debug, Deserialize, Validate)]
pub struct AdminLoginRequest {
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub password: String,
}

#[derive(Debug, Deserialize, Validate)]
pub struct AdminTotpRequest {
    #[serde(default, alias = "pendingToken")]
    pub pending_token: String,
    #[serde(default)]
    pub code: String,
}

fn default_locale() -> String {
    "en".to_string()
}

fn is_production() -> bool {
    std::env::var("APP_ENV")
        .map(|v| v.trim().eq_ignore_ascii_case("production"))
        .unwrap_or(false)
}

fn admin_token() -> Option<String> {
    std::env::var("ADMIN_TOKEN")
        .ok()
        .map(|v| v.trim().to_string())
        .filter(|v| !v.is_empty())
        .or_else(|| {
            if is_production() {
                None
            } else {
                Some(DEFAULT_DEV_ADMIN_TOKEN.to_string())
            }
        })
}

fn admin_email() -> Option<String> {
    std::env::var("ADMIN_EMAIL")
        .ok()
        .map(|v| v.trim().to_string())
        .filter(|v| !v.is_empty())
        .or_else(|| {
            if is_production() {
                None
            } else {
                Some(DEFAULT_DEV_ADMIN_EMAIL.to_string())
            }
        })
}

fn admin_password() -> Option<String> {
    std::env::var("ADMIN_PASSWORD")
        .ok()
        .filter(|v| !v.is_empty())
        .or_else(|| {
            if is_production() {
                None
            } else {
                Some(DEFAULT_DEV_ADMIN_PASSWORD.to_string())
            }
        })
}

fn admin_sessions() -> &'static Mutex<HashMap<String, AdminUser>> {
    ADMIN_SESSIONS.get_or_init(|| Mutex::new(HashMap::new()))
}

fn pending_totp_sessions() -> &'static Mutex<HashMap<String, (AdminUser, Instant)>> {
    PENDING_TOTP_SESSIONS.get_or_init(|| Mutex::new(HashMap::new()))
}

fn admin_totp_secret() -> Option<String> {
    std::env::var("ADMIN_TOTP_SECRET")
        .ok()
        .map(|v| v.trim().to_string())
        .filter(|v| !v.is_empty())
}

fn check_admin_auth_rate_limit(key: &str) -> bool {
    let map = ADMIN_AUTH_RATE_LIMITS.get_or_init(|| Mutex::new(HashMap::new()));
    let Ok(mut guard) = map.lock() else {
        return true;
    };
    let now = Instant::now();
    let entries = guard.entry(key.to_string()).or_default();
    while let Some(&front) = entries.front() {
        if now.duration_since(front) >= CONTACT_RATE_LIMIT_WINDOW {
            entries.pop_front();
        } else {
            break;
        }
    }
    if entries.len() >= ADMIN_AUTH_RATE_LIMIT_MAX {
        return false;
    }
    entries.push_back(now);
    true
}

fn decode_base32(input: &str) -> Option<Vec<u8>> {
    let mut buffer: u32 = 0;
    let mut bits_left: u8 = 0;
    let mut out = Vec::new();
    for ch in input.bytes() {
        let val = match ch {
            b'A'..=b'Z' => ch - b'A',
            b'a'..=b'z' => ch - b'a',
            b'2'..=b'7' => ch - b'2' + 26,
            b'=' | b' ' | b'-' | b'\t' | b'\r' | b'\n' => continue,
            _ => return None,
        };
        buffer = (buffer << 5) | u32::from(val);
        bits_left += 5;
        if bits_left >= 8 {
            bits_left -= 8;
            out.push(((buffer >> bits_left) & 0xff) as u8);
        }
    }
    if out.is_empty() { None } else { Some(out) }
}

fn sha1_digest(data: &[u8]) -> [u8; 20] {
    let mut msg = data.to_vec();
    let bit_len = (data.len() as u64).wrapping_mul(8);
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());

    let mut h0: u32 = 0x67452301;
    let mut h1: u32 = 0xEFCDAB89;
    let mut h2: u32 = 0x98BADCFE;
    let mut h3: u32 = 0x10325476;
    let mut h4: u32 = 0xC3D2E1F0;

    for chunk in msg.chunks_exact(64) {
        let mut w = [0u32; 80];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([
                chunk[i * 4],
                chunk[i * 4 + 1],
                chunk[i * 4 + 2],
                chunk[i * 4 + 3],
            ]);
        }
        for i in 16..80 {
            w[i] = (w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]).rotate_left(1);
        }

        let (mut a, mut b, mut c, mut d, mut e) = (h0, h1, h2, h3, h4);
        for (i, &word) in w.iter().enumerate() {
            let (f, k) = match i {
                0..=19 => ((b & c) | ((!b) & d), 0x5A827999u32),
                20..=39 => (b ^ c ^ d, 0x6ED9EBA1u32),
                40..=59 => ((b & c) | (b & d) | (c & d), 0x8F1BBCDCu32),
                _ => (b ^ c ^ d, 0xCA62C1D6u32),
            };
            let temp = a
                .rotate_left(5)
                .wrapping_add(f)
                .wrapping_add(e)
                .wrapping_add(k)
                .wrapping_add(word);
            e = d;
            d = c;
            c = b.rotate_left(30);
            b = a;
            a = temp;
        }

        h0 = h0.wrapping_add(a);
        h1 = h1.wrapping_add(b);
        h2 = h2.wrapping_add(c);
        h3 = h3.wrapping_add(d);
        h4 = h4.wrapping_add(e);
    }

    let mut out = [0u8; 20];
    for (i, h) in [h0, h1, h2, h3, h4].into_iter().enumerate() {
        out[i * 4..i * 4 + 4].copy_from_slice(&h.to_be_bytes());
    }
    out
}

fn hmac_sha1(key: &[u8], message: &[u8]) -> [u8; 20] {
    let mut key_block = [0u8; 64];
    if key.len() > 64 {
        let hashed = sha1_digest(key);
        key_block[..20].copy_from_slice(&hashed);
    } else {
        key_block[..key.len()].copy_from_slice(key);
    }

    let mut o_key_pad = [0x5cu8; 64];
    let mut i_key_pad = [0x36u8; 64];
    for i in 0..64 {
        o_key_pad[i] ^= key_block[i];
        i_key_pad[i] ^= key_block[i];
    }

    let mut inner = Vec::with_capacity(64 + message.len());
    inner.extend_from_slice(&i_key_pad);
    inner.extend_from_slice(message);
    let inner_hash = sha1_digest(&inner);

    let mut outer = Vec::with_capacity(64 + 20);
    outer.extend_from_slice(&o_key_pad);
    outer.extend_from_slice(&inner_hash);
    sha1_digest(&outer)
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    let max_len = a.len().max(b.len());
    let mut diff = a.len() ^ b.len();
    for i in 0..max_len {
        let x = a.get(i).copied().unwrap_or(0);
        let y = b.get(i).copied().unwrap_or(0);
        diff |= usize::from(x ^ y);
    }
    diff == 0
}

fn generate_session_token(prefix: &str) -> String {
    use std::io::Read;
    let mut buf = [0u8; 24];
    if let Ok(mut f) = std::fs::File::open("/dev/urandom") {
        if f.read_exact(&mut buf).is_ok() {
            let hex: String = buf.iter().map(|b| format!("{b:02x}")).collect();
            return format!("{prefix}_{hex}");
        }
    }
    format!("{prefix}_{}_{}", uuid_short(), uuid_short())
}

pub fn verify_totp_code(secret_b32: &str, code: &str, unix_secs: u64) -> bool {
    let trimmed = code.trim();
    if trimmed.len() != 6 || !trimmed.bytes().all(|b| b.is_ascii_digit()) {
        return false;
    }
    let Some(secret) = decode_base32(secret_b32) else {
        return false;
    };
    let step = unix_secs / 30;
    for offset in [-1i64, 0, 1] {
        let candidate_step = (step as i64) + offset;
        if candidate_step < 0 {
            continue;
        }
        let hash = hmac_sha1(&secret, &(candidate_step as u64).to_be_bytes());
        let off = (hash[19] & 0x0f) as usize;
        let binary = ((u32::from(hash[off]) & 0x7f) << 24)
            | (u32::from(hash[off + 1]) << 16)
            | (u32::from(hash[off + 2]) << 8)
            | u32::from(hash[off + 3]);
        let otp = format!("{:06}", binary % 1_000_000);
        if constant_time_eq(otp.as_bytes(), trimmed.as_bytes()) {
            return true;
        }
    }
    false
}

fn extract_admin_token(headers: &HeaderMap) -> Option<String> {
    if let Some(auth) = headers
        .get("Authorization")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
    {
        if auth.len() >= 7 && auth[..7].eq_ignore_ascii_case("bearer ") {
            let token = auth[7..].trim();
            if !token.is_empty() {
                return Some(token.to_string());
            }
        }
    }

    headers
        .get("X-Admin-Token")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .filter(|v| !v.is_empty())
        .map(str::to_string)
}

fn authorize_admin(headers: &HeaderMap) -> Result<AdminUser, Response> {
    let Some(provided) = extract_admin_token(headers) else {
        return Err((
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "Unauthorized: invalid or missing admin token." })),
        )
            .into_response());
    };

    if let Some(expected_token) = admin_token() {
        if constant_time_eq(provided.as_bytes(), expected_token.as_bytes()) {
            return Ok(AdminUser {
                email: admin_email().unwrap_or_else(|| "admin@fillscode.tech".to_string()),
                name: "Fills Code Admin".to_string(),
                role: "admin".to_string(),
            });
        }
    }

    if let Ok(sessions) = admin_sessions().lock() {
        if let Some(user) = sessions.get(&provided) {
            return Ok(user.clone());
        }
    }

    Err((
        StatusCode::UNAUTHORIZED,
        Json(json!({ "error": "Unauthorized: invalid or missing admin token." })),
    )
        .into_response())
}

fn validation_error(field: &str, message: &str) -> Response {
    (
        StatusCode::UNPROCESSABLE_ENTITY,
        Json(json!({
            "message": message,
            "errors": {
                field: [message]
            }
        })),
    )
        .into_response()
}

fn contact_rate_limit_key(headers: &HeaderMap) -> String {
    if let Some(key) = headers
        .get("X-RateLimit-Key")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .filter(|v| !v.is_empty())
    {
        return key.to_string();
    }

    if let Some(forwarded) = headers
        .get("X-Forwarded-For")
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.split(',').next())
        .map(str::trim)
        .filter(|v| !v.is_empty())
    {
        return forwarded.to_string();
    }

    if let Some(real_ip) = headers
        .get("X-Real-IP")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .filter(|v| !v.is_empty())
    {
        return real_ip.to_string();
    }

    "global".to_string()
}

fn check_contact_rate_limit(key: &str) -> bool {
    let map = CONTACT_RATE_LIMITS.get_or_init(|| Mutex::new(HashMap::new()));
    let Ok(mut guard) = map.lock() else {
        return true;
    };
    let now = Instant::now();
    let entries = guard.entry(key.to_string()).or_default();
    while let Some(&front) = entries.front() {
        if now.duration_since(front) >= CONTACT_RATE_LIMIT_WINDOW {
            entries.pop_front();
        } else {
            break;
        }
    }
    if entries.len() >= CONTACT_RATE_LIMIT_MAX {
        return false;
    }
    entries.push_back(now);
    true
}

fn is_valid_email(email: &str) -> bool {
    if email.len() > 150 || email.contains(char::is_whitespace) {
        return false;
    }
    let Some((local, domain)) = email.split_once('@') else {
        return false;
    };
    if local.is_empty() || domain.is_empty() || domain.contains('@') {
        return false;
    }
    let Some((host, tld)) = domain.rsplit_once('.') else {
        return false;
    };
    !host.is_empty() && tld.len() >= 2 && !domain.starts_with('.') && !domain.ends_with('.')
}

#[derive(Debug, db::FromRow)]
struct ProjectRow {
    id: i64,
    external_id: Option<String>,
    slug_en: String,
    slug_id: String,
    title_en: String,
    title_id: String,
    category_en: String,
    category_id: String,
    summary_en: String,
    summary_id: String,
    description_en: String,
    description_id: String,
    cover: String,
    gallery_json: Option<String>,
    tech_tags_json: String,
    demo_url: Option<String>,
    repo_url: Option<String>,
    status: String,
    featured: bool,
    sort_order: i32,
    year: Option<String>,
    client: Option<String>,
}

#[derive(Debug, db::FromRow)]
struct ArticleRow {
    id: i64,
    external_id: Option<String>,
    slug_en: String,
    slug_id: String,
    title_en: String,
    title_id: String,
    excerpt_en: String,
    excerpt_id: String,
    body_en: String,
    body_id: String,
    cover: String,
    category_en: String,
    category_id: String,
    tags_json: String,
    reading_time_min: i32,
    status: String,
    published_at: String,
    author: String,
}

#[derive(Debug, db::FromRow)]
struct CertificateRow {
    id: i64,
    external_id: Option<String>,
    title_en: String,
    title_id: String,
    issuer: String,
    issued_at: String,
    expires_at: Option<String>,
    credential_id: Option<String>,
    credential_url: Option<String>,
    image: String,
    description_en: Option<String>,
    description_id: Option<String>,
    featured: bool,
    sort_order: i32,
}

#[derive(Debug, db::FromRow)]
struct TestimonialRow {
    id: i64,
    external_id: Option<String>,
    name: String,
    role_en: String,
    role_id: String,
    company: Option<String>,
    quote_en: String,
    quote_id: String,
    avatar: Option<String>,
    rating: i32,
    verified: bool,
    consent_given: bool,
    status: String,
}

#[derive(Debug, db::FromRow)]
struct TeamMemberRow {
    member_key: String,
    name: String,
    role_en: String,
    role_id: String,
    bio_en: String,
    bio_id: String,
    portrait: String,
    socials_json: String,
    specialties_json: Option<String>,
}

#[derive(Debug, db::FromRow)]
struct SkillGroupRow {
    id: i64,
    external_id: Option<String>,
    title_en: String,
    title_id: String,
    description_en: String,
    description_id: String,
    icon: String,
    skills_json: String,
    show_in_hero: bool,
    show_in_about: bool,
    sort_order: i32,
}

#[derive(Debug, db::FromRow, Serialize)]
#[serde(rename_all = "camelCase")]
struct ContactMessageRow {
    #[serde(skip_serializing)]
    #[db(rename = "id")]
    db_id: i64,
    #[serde(rename = "id")]
    external_id: String,
    name: String,
    email: String,
    subject: Option<String>,
    message: String,
    locale: String,
    status: String,
    internal_note: Option<String>,
    created_at: Option<String>,
}

fn parse_json_array(raw: Option<&str>) -> Vec<Value> {
    raw.and_then(|s| serde_json::from_str::<Vec<Value>>(s).ok())
        .unwrap_or_default()
}

pub async fn get_content() -> Response {
    if let Ok(Some(payload)) = db::table("portfolio_snapshots")
        .filter(col("snapshot_key").eq("public"))
        .value::<String>("payload_json")
        .await
    {
        if let Ok(val) = serde_json::from_str::<Value>(&payload) {
            if val.is_object() {
                return (StatusCode::OK, Json(val)).into_response();
            }
        }
    }

    let projects = db::table("projects")
        .order_by(col("sort_order").asc())
        .get::<ProjectRow>()
        .await
        .unwrap_or_default()
        .into_iter()
        .map(|p| {
            json!({
                "id": p.external_id.unwrap_or_else(|| format!("proj-{}", p.id)),
                "slug": { "en": p.slug_en, "id": p.slug_id },
                "title": { "en": p.title_en, "id": p.title_id },
                "category": { "en": p.category_en, "id": p.category_id },
                "summary": { "en": p.summary_en, "id": p.summary_id },
                "description": { "en": p.description_en, "id": p.description_id },
                "cover": p.cover,
                "gallery": parse_json_array(p.gallery_json.as_deref()),
                "tags": parse_json_array(Some(&p.tech_tags_json)),
                "href": p.demo_url,
                "repoHref": p.repo_url,
                "status": p.status,
                "featured": p.featured,
                "order": p.sort_order,
                "year": p.year.unwrap_or_else(|| "2025".to_string()),
                "client": p.client,
            })
        })
        .collect::<Vec<_>>();

    let articles = db::table("articles")
        .order_by(col("id").desc())
        .get::<ArticleRow>()
        .await
        .unwrap_or_default()
        .into_iter()
        .map(|a| {
            json!({
                "id": a.external_id.unwrap_or_else(|| format!("art-{}", a.id)),
                "slug": { "en": a.slug_en, "id": a.slug_id },
                "title": { "en": a.title_en, "id": a.title_id },
                "excerpt": { "en": a.excerpt_en, "id": a.excerpt_id },
                "content": { "en": a.body_en, "id": a.body_id },
                "cover": a.cover,
                "category": { "en": a.category_en, "id": a.category_id },
                "tags": parse_json_array(Some(&a.tags_json)),
                "status": a.status,
                "publishedAt": a.published_at,
                "readingTimeMinutes": a.reading_time_min,
                "author": a.author,
            })
        })
        .collect::<Vec<_>>();

    let certificates = db::table("certificates")
        .order_by(col("sort_order").asc())
        .get::<CertificateRow>()
        .await
        .unwrap_or_default()
        .into_iter()
        .map(|c| {
            let description = match (c.description_en, c.description_id) {
                (Some(en), Some(id)) => Some(json!({ "en": en, "id": id })),
                _ => None,
            };
            json!({
                "id": c.external_id.unwrap_or_else(|| format!("cert-{}", c.id)),
                "title": { "en": c.title_en, "id": c.title_id },
                "issuer": c.issuer,
                "issuedAt": c.issued_at,
                "expiresAt": c.expires_at,
                "credentialId": c.credential_id,
                "credentialUrl": c.credential_url,
                "image": c.image,
                "description": description,
                "featured": c.featured,
                "order": c.sort_order,
            })
        })
        .collect::<Vec<_>>();

    let testimonials = db::table("testimonials")
        .order_by(col("id").asc())
        .get::<TestimonialRow>()
        .await
        .unwrap_or_default()
        .into_iter()
        .map(|t| {
            json!({
                "id": t.external_id.unwrap_or_else(|| format!("test-{}", t.id)),
                "quote": { "en": t.quote_en, "id": t.quote_id },
                "name": t.name,
                "role": { "en": t.role_en, "id": t.role_id },
                "company": t.company,
                "avatar": t.avatar,
                "rating": t.rating,
                "verified": t.verified,
                "consentGiven": t.consent_given,
                "status": t.status,
            })
        })
        .collect::<Vec<_>>();

    let team = db::table("team_members")
        .order_by(col("sort_order").asc())
        .get::<TeamMemberRow>()
        .await
        .unwrap_or_default()
        .into_iter()
        .map(|m| {
            json!({
                "id": m.member_key,
                "name": m.name,
                "role": { "en": m.role_en, "id": m.role_id },
                "bio": { "en": m.bio_en, "id": m.bio_id },
                "portrait": m.portrait,
                "socials": parse_json_array(Some(&m.socials_json)),
                "specialties": parse_json_array(m.specialties_json.as_deref()),
            })
        })
        .collect::<Vec<_>>();

    let skill_groups = db::table("skill_groups")
        .order_by(col("sort_order").asc())
        .get::<SkillGroupRow>()
        .await
        .unwrap_or_default()
        .into_iter()
        .map(|sg| {
            json!({
                "id": sg.external_id.unwrap_or_else(|| format!("sg-{}", sg.id)),
                "title": { "en": sg.title_en, "id": sg.title_id },
                "description": { "en": sg.description_en, "id": sg.description_id },
                "icon": sg.icon,
                "skills": parse_json_array(Some(&sg.skills_json)),
                "showInHero": sg.show_in_hero,
                "showInAbout": sg.show_in_about,
                "order": sg.sort_order,
            })
        })
        .collect::<Vec<_>>();

    (
        StatusCode::OK,
        Json(json!({
            "projects": projects,
            "articles": articles,
            "certificates": certificates,
            "testimonials": testimonials,
            "team": team,
            "skillGroups": skill_groups,
        })),
    )
        .into_response()
}

pub async fn submit_contact(headers: HeaderMap, Json(body): Json<ContactRequest>) -> Response {
    if !body.honeypot.trim().is_empty() {
        return (StatusCode::OK, Json(json!({ "ok": true }))).into_response();
    }

    let name = body.name.trim();
    let email = body.email.trim();
    let subject = body.subject.trim();
    let message = body.message.trim();
    let locale_raw = body.locale.trim();

    if name.chars().count() < 2 || name.chars().count() > 100 {
        return validation_error("name", "Name must be between 2 and 100 characters.");
    }
    if !is_valid_email(email) {
        return validation_error("email", "Please provide a valid email address.");
    }
    if subject.chars().count() > 150 {
        return validation_error("subject", "Subject must be 150 characters or fewer.");
    }
    if message.chars().count() < 10 || message.chars().count() > 2000 {
        return validation_error("message", "Message must be between 10 and 2,000 characters.");
    }
    if !locale_raw.is_empty() && locale_raw != "en" && locale_raw != "id" {
        return validation_error("locale", "Locale must be either 'en' or 'id'.");
    }

    let rate_key = contact_rate_limit_key(&headers);
    if !check_contact_rate_limit(&rate_key) {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({
                "message": "Too many contact requests. Please try again in a minute.",
                "error": "Too many contact requests. Please try again in a minute."
            })),
        )
            .into_response();
    }

    let external_id = format!("msg-{}", uuid_short());
    let locale = if locale_raw == "id" { "id" } else { "en" };
    let stored_subject = if subject.is_empty() {
        "General Inquiry"
    } else {
        subject
    };

    if let Err(err) = db::table("contact_messages")
        .insert(db::values! {
            external_id: external_id.as_str(),
            name: name,
            email: email,
            subject: stored_subject,
            message: message,
            locale: locale,
            status: "new",
        })
        .await
    {
        tracing::error!("failed to save contact message: {err}");
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": "Failed to save contact message." })),
        )
            .into_response();
    }

    (
        StatusCode::CREATED,
        Json(json!({ "ok": true, "id": external_id })),
    )
        .into_response()
}

pub async fn admin_login(headers: HeaderMap, Json(body): Json<AdminLoginRequest>) -> Response {
    let rate_key = contact_rate_limit_key(&headers);
    if !check_admin_auth_rate_limit(&rate_key) {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({ "error": "Too many login attempts. Please wait a minute and try again." })),
        )
            .into_response();
    }

    let email = body.email.trim();
    if email.is_empty() {
        return validation_error("email", "Email is required.");
    }
    if body.password.is_empty() {
        return validation_error("password", "Password is required.");
    }

    let (Some(expected_email), Some(expected_password)) = (admin_email(), admin_password()) else {
        return (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(json!({
                "message": "Admin authentication is not configured on the server.",
                "error": "Admin authentication is not configured on the server."
            })),
        )
            .into_response();
    };

    if !email.eq_ignore_ascii_case(&expected_email)
        || !constant_time_eq(body.password.as_bytes(), expected_password.as_bytes())
    {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({
                "message": "Invalid email or password.",
                "error": "Invalid email or password."
            })),
        )
            .into_response();
    }

    let user = AdminUser {
        email: expected_email,
        name: "Fills Code Admin".to_string(),
        role: "admin".to_string(),
    };

    if admin_totp_secret().is_some() {
        let pending_token = generate_session_token("fsc_totp");
        if let Ok(mut pending) = pending_totp_sessions().lock() {
            let now = Instant::now();
            pending.retain(|_, (_, created)| now.duration_since(*created) < PENDING_TOTP_TTL);
            pending.insert(pending_token.clone(), (user.clone(), now));
        }

        return (
            StatusCode::OK,
            Json(json!({
                "ok": true,
                "requiresTotp": true,
                "pendingToken": pending_token,
                "user": user,
            })),
        )
            .into_response();
    }

    let token = generate_session_token("fsc_admin");
    if let Ok(mut sessions) = admin_sessions().lock() {
        sessions.insert(token.clone(), user.clone());
    }

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "requiresTotp": false,
            "token": token,
            "user": user,
        })),
    )
        .into_response()
}

pub async fn admin_verify_totp(headers: HeaderMap, Json(body): Json<AdminTotpRequest>) -> Response {
    let rate_key = contact_rate_limit_key(&headers);
    if !check_admin_auth_rate_limit(&rate_key) {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({ "error": "Too many verification attempts. Please wait a minute and try again." })),
        )
            .into_response();
    }

    let Some(secret) = admin_totp_secret() else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "TOTP verification is not configured on the server." })),
        )
            .into_response();
    };

    let pending_token = body.pending_token.trim();
    if pending_token.is_empty() {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "Invalid or expired verification session." })),
        )
            .into_response();
    }

    let user = {
        let Ok(mut pending) = pending_totp_sessions().lock() else {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": "Session store unavailable." })),
            )
                .into_response();
        };
        let now = Instant::now();
        pending.retain(|_, (_, created)| now.duration_since(*created) < PENDING_TOTP_TTL);
        pending.get(pending_token).map(|(u, _)| u.clone())
    };

    let Some(user) = user else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "Invalid or expired verification session." })),
        )
            .into_response();
    };

    let now_secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);

    if !verify_totp_code(&secret, &body.code, now_secs) {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "Invalid 6-digit authenticator code." })),
        )
            .into_response();
    }

    if let Ok(mut pending) = pending_totp_sessions().lock() {
        pending.remove(pending_token);
    }

    let token = generate_session_token("fsc_admin");
    if let Ok(mut sessions) = admin_sessions().lock() {
        sessions.insert(token.clone(), user.clone());
    }

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "token": token,
            "user": user,
        })),
    )
        .into_response()
}

pub async fn admin_me(headers: HeaderMap) -> Response {
    match authorize_admin(&headers) {
        Ok(user) => (
            StatusCode::OK,
            Json(json!({
                "ok": true,
                "user": user,
            })),
        )
            .into_response(),
        Err(resp) => resp,
    }
}

pub async fn admin_logout(headers: HeaderMap) -> Response {
    if let Some(token) = extract_admin_token(&headers) {
        if let Ok(mut sessions) = admin_sessions().lock() {
            sessions.remove(&token);
        }
    }

    (StatusCode::OK, Json(json!({ "ok": true }))).into_response()
}

pub async fn admin_list_messages(headers: HeaderMap) -> Response {
    if let Err(resp) = authorize_admin(&headers) {
        return resp;
    }

    match db::table("contact_messages")
        .select([
            "id",
            "external_id",
            "name",
            "email",
            "subject",
            "message",
            "locale",
            "status",
            "internal_note",
            "created_at",
        ])
        .order_by(col("id").desc())
        .get::<ContactMessageRow>()
        .await
    {
        Ok(messages) => {
            let total = messages.len();
            (
                StatusCode::OK,
                Json(json!({
                    "messages": messages,
                    "total": total,
                })),
            )
                .into_response()
        }
        Err(err) => {
            tracing::error!("failed to fetch contact messages: {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": "Failed to load contact messages." })),
            )
                .into_response()
        }
    }
}

pub async fn admin_update_message(
    headers: HeaderMap,
    Params(id): Params<String>,
    Json(body): Json<UpdateMessageRequest>,
) -> Response {
    if let Err(resp) = authorize_admin(&headers) {
        return resp;
    }

    if body.status.is_none() && body.internal_note.is_none() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Provide at least 'status' or 'internalNote' to update." })),
        )
            .into_response();
    }

    if let Some(ref status) = body.status {
        if !VALID_MESSAGE_STATUSES.contains(&status.as_str()) {
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({ "error": "Invalid message status." })),
            )
                .into_response();
        }
    }

    let existing = match db::table("contact_messages")
        .select([
            "id",
            "external_id",
            "name",
            "email",
            "subject",
            "message",
            "locale",
            "status",
            "internal_note",
            "created_at",
        ])
        .filter(col("external_id").eq(id.as_str()))
        .first::<ContactMessageRow>()
        .await
    {
        Ok(Some(row)) => Some(row),
        Ok(None) => {
            if let Ok(num_id) = id.parse::<i64>() {
                db::table("contact_messages")
                    .select([
                        "id",
                        "external_id",
                        "name",
                        "email",
                        "subject",
                        "message",
                        "locale",
                        "status",
                        "internal_note",
                        "created_at",
                    ])
                    .filter(col("id").eq(num_id))
                    .first::<ContactMessageRow>()
                    .await
                    .unwrap_or(None)
            } else {
                None
            }
        }
        Err(err) => {
            tracing::error!("failed to lookup contact message: {err}");
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": "Failed to look up message." })),
            )
                .into_response();
        }
    };

    let Some(msg) = existing else {
        return (
            StatusCode::NOT_FOUND,
            Json(json!({ "error": "Contact message not found." })),
        )
            .into_response();
    };

    let next_status = body.status.unwrap_or_else(|| msg.status.clone());
    let next_note = body.internal_note.or(msg.internal_note.clone());

    if let Err(err) = db::table("contact_messages")
        .filter(col("id").eq(msg.db_id))
        .update(db::values! {
            status: next_status.as_str(),
            internal_note: next_note.as_deref(),
        })
        .await
    {
        tracing::error!("failed to update contact message: {err}");
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": "Failed to update contact message." })),
        )
            .into_response();
    }

    let summary = format!(
        "Updated contact message {} (status: {})",
        msg.external_id, next_status
    );
    let _ = db::table("activity_logs")
        .insert(db::values! {
            actor: "Admin",
            action: "update",
            entity: "contact_message",
            entity_id: msg.external_id.as_str(),
            summary: summary.as_str(),
        })
        .await;

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "message": {
                "id": msg.external_id,
                "name": msg.name,
                "email": msg.email,
                "subject": msg.subject,
                "message": msg.message,
                "locale": msg.locale,
                "status": next_status,
                "internalNote": next_note,
                "createdAt": msg.created_at,
            }
        })),
    )
        .into_response()
}

pub async fn admin_update_content(
    headers: HeaderMap,
    Json(payload): Json<Value>,
) -> Response {
    if let Err(resp) = authorize_admin(&headers) {
        return resp;
    }

    if !payload.is_object() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Content payload must be a JSON object." })),
        )
            .into_response();
    }

    let payload_json = match serde_json::to_string(&payload) {
        Ok(s) => s,
        Err(err) => {
            tracing::error!("failed to serialize portfolio snapshot: {err}");
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({ "error": "Invalid JSON payload." })),
            )
                .into_response();
        }
    };

    if let Err(err) = db::table("portfolio_snapshots")
        .update_or_insert(
            db::values! { snapshot_key: "public" },
            db::values! { payload_json: payload_json.as_str() },
        )
        .await
    {
        tracing::error!("failed to save portfolio snapshot: {err}");
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": "Failed to save portfolio snapshot." })),
        )
            .into_response();
    }

    if let Err(err) = db::table("activity_logs")
        .insert(db::values! {
            actor: "Admin",
            action: "publish",
            entity: "portfolio_snapshot",
            entity_id: "public",
            summary: "Updated public portfolio snapshot",
        })
        .await
    {
        tracing::error!("failed to record activity log: {err}");
    }

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "snapshotKey": "public",
        })),
    )
        .into_response()
}

#[derive(Debug, db::FromRow)]
struct SitemapSlugRow {
    slug_en: String,
    slug_id: String,
}

fn app_base_url() -> String {
    std::env::var("APP_URL")
        .ok()
        .map(|v| v.trim().trim_end_matches('/').to_string())
        .filter(|v| !v.is_empty())
        .unwrap_or_else(|| "https://fillscode.tech".to_string())
}

fn xml_escape(input: &str) -> String {
    input
        .replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&apos;")
}

pub async fn robots_txt() -> Response {
    let base_url = app_base_url();
    let body = format!(
        "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: {base_url}/sitemap.xml\n"
    );

    (
        StatusCode::OK,
        [("content-type", "text/plain; charset=utf-8")],
        body,
    )
        .into_response()
}

pub async fn sitemap_xml() -> Response {
    let base_url = app_base_url();
    let mut paths: Vec<String> = vec![
        "/".to_string(),
        "/en".to_string(),
        "/id".to_string(),
        "/articles".to_string(),
        "/certificates".to_string(),
    ];

    if let Ok(projects) = db::table("projects")
        .select(["slug_en", "slug_id"])
        .filter(col("status").eq("published"))
        .order_by(col("sort_order").asc())
        .get::<SitemapSlugRow>()
        .await
    {
        for p in projects {
            if !p.slug_en.trim().is_empty() {
                paths.push(format!("/projects/{}", p.slug_en.trim()));
                paths.push(format!("/en/projects/{}", p.slug_en.trim()));
            }
            if !p.slug_id.trim().is_empty() {
                paths.push(format!("/id/projects/{}", p.slug_id.trim()));
            }
        }
    }

    if let Ok(articles) = db::table("articles")
        .select(["slug_en", "slug_id"])
        .filter(col("status").eq("published"))
        .order_by(col("id").desc())
        .get::<SitemapSlugRow>()
        .await
    {
        for a in articles {
            if !a.slug_en.trim().is_empty() {
                paths.push(format!("/articles/{}", a.slug_en.trim()));
                paths.push(format!("/en/articles/{}", a.slug_en.trim()));
            }
            if !a.slug_id.trim().is_empty() {
                paths.push(format!("/id/articles/{}", a.slug_id.trim()));
            }
        }
    }

    let mut seen = HashSet::new();
    let mut urls_xml = String::new();
    for path in paths {
        if seen.insert(path.clone()) {
            let loc = if path == "/" {
                format!("{base_url}/")
            } else {
                format!("{base_url}{path}")
            };
            urls_xml.push_str(&format!("  <url><loc>{}</loc></url>\n", xml_escape(&loc)));
        }
    }

    let xml = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{urls_xml}</urlset>\n"
    );

    (
        StatusCode::OK,
        [("content-type", "application/xml; charset=utf-8")],
        xml,
    )
        .into_response()
}

fn uuid_short() -> String {
    use std::sync::atomic::{AtomicU64, Ordering};
    use std::time::{SystemTime, UNIX_EPOCH};

    static COUNTER: AtomicU64 = AtomicU64::new(0);
    let seq = COUNTER.fetch_add(1, Ordering::Relaxed);
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    format!("{:x}{:02x}", nanos & 0xffff_ffff, seq & 0xff)
}
