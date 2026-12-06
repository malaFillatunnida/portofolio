use laravel::db::{self, col};
use laravel::http::{HeaderMap, Response};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::Validate;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

const DEFAULT_DEV_ADMIN_TOKEN: &str = "fillscode-dev-admin-token";
const VALID_MESSAGE_STATUSES: [&str; 5] = ["new", "read", "replied", "archived", "spam"];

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

fn default_locale() -> String {
    "en".to_string()
}

fn admin_token() -> String {
    std::env::var("ADMIN_TOKEN")
        .ok()
        .map(|v| v.trim().to_string())
        .filter(|v| !v.is_empty())
        .unwrap_or_else(|| DEFAULT_DEV_ADMIN_TOKEN.to_string())
}

fn authorize_admin(headers: &HeaderMap) -> Result<(), Response> {
    let provided = headers
        .get("X-Admin-Token")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .unwrap_or("");

    let expected = admin_token();
    if provided.is_empty() || provided != expected {
        return Err((
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "Unauthorized: invalid or missing X-Admin-Token." })),
        )
            .into_response());
    }

    Ok(())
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

pub async fn submit_contact(Json(body): Json<ContactRequest>) -> Response {
    if !body.honeypot.trim().is_empty() {
        return (StatusCode::OK, Json(json!({ "ok": true }))).into_response();
    }

    let name = body.name.trim();
    let email = body.email.trim();
    let subject = body.subject.trim();
    let message = body.message.trim();
    let locale_raw = body.locale.trim();

    if name.chars().count() < 2 || name.chars().count() > 100 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Name must be between 2 and 100 characters." })),
        )
            .into_response();
    }
    if !is_valid_email(email) {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Valid email address is required." })),
        )
            .into_response();
    }
    if subject.chars().count() > 150 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Subject must be 150 characters or fewer." })),
        )
            .into_response();
    }
    if message.chars().count() < 10 || message.chars().count() > 2000 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Message must be between 10 and 2,000 characters." })),
        )
            .into_response();
    }
    if !locale_raw.is_empty() && locale_raw != "en" && locale_raw != "id" {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Locale must be either 'en' or 'id'." })),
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
