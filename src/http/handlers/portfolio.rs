use laravel::db::{self, col};
use laravel::http::Response;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::Validate;
use serde::Deserialize;
use serde_json::{Value, json};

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

fn default_locale() -> String {
    "en".to_string()
}

pub async fn get_content() -> Json<Value> {
    if let Ok(Some(payload)) = db::table("portfolio_snapshots")
        .filter(col("snapshot_key").eq("public"))
        .value::<String>("payload_json")
        .await
    {
        if let Ok(val) = serde_json::from_str::<Value>(&payload) {
            return Json(val);
        }
    }
    Json(json!({}))
}

pub async fn submit_contact(Json(body): Json<ContactRequest>) -> Response {
    if !body.honeypot.trim().is_empty() {
        return (StatusCode::OK, Json(json!({ "ok": true }))).into_response();
    }

    let name = body.name.trim();
    let email = body.email.trim();
    let subject = body.subject.trim();
    let message = body.message.trim();

    if name.len() < 2 || name.len() > 100 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Name must be between 2 and 100 characters." })),
        )
            .into_response();
    }
    if !email.contains('@') || !email.contains('.') {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Valid email address is required." })),
        )
            .into_response();
    }
    if subject.len() > 150 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Subject must be 150 characters or fewer." })),
        )
            .into_response();
    }
    if message.len() < 10 || message.len() > 2000 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Message must be between 10 and 2,000 characters." })),
        )
            .into_response();
    }

    let external_id = format!("msg-{}", uuid_short());
    let locale = if body.locale == "id" { "id" } else { "en" };

    let _ = db::table("contact_messages")
        .insert(db::values! {
            external_id: external_id.as_str(),
            name: name,
            email: email,
            subject: subject,
            message: message,
            locale: locale,
            status: "new",
        })
        .await;

    (
        StatusCode::CREATED,
        Json(json!({ "ok": true, "id": external_id })),
    )
        .into_response()
}

fn uuid_short() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    format!("{:x}", nanos & 0xffff_ffff)
}
