use laravel::db::{self, col};
use laravel::testing::prelude::*;

const DEV_ADMIN_TOKEN: &str = "fillscode-dev-admin-token";

#[laravel::test]
async fn the_api_reports_laravels_version(app: Application) {
    app.get("/api/version")
        .await
        .assert_ok()
        .assert_json(json!({ "laravel": laravel::VERSION }));
}

#[laravel::test]
async fn get_content_returns_structured_json_and_seeded_snapshot(app: Application) {
    // Before seeding, returns structured JSON with all portfolio keys
    let empty_resp = app.get("/api/content").await;
    empty_resp.assert_ok();
    let empty_json = empty_resp.json();
    assert!(empty_json["projects"].is_array());
    assert!(empty_json["articles"].is_array());
    assert!(empty_json["certificates"].is_array());
    assert!(empty_json["testimonials"].is_array());
    assert!(empty_json["team"].is_array());
    assert!(empty_json["skillGroups"].is_array());

    // Run seeder and verify snapshot + tables are populated
    app::seeders::database().await.expect("seeder should succeed");
    // Run seeder a second time to verify idempotency
    app::seeders::database().await.expect("seeder should be idempotent");

    let seeded_resp = app.get("/api/content").await;
    seeded_resp.assert_ok();
    let seeded_json = seeded_resp.json();
    assert_eq!(seeded_json["projects"].as_array().map(Vec::len), Some(2));
    assert_eq!(seeded_json["articles"].as_array().map(Vec::len), Some(1));
    assert_eq!(seeded_json["certificates"].as_array().map(Vec::len), Some(1));
    assert_eq!(seeded_json["testimonials"].as_array().map(Vec::len), Some(1));
    assert_eq!(seeded_json["team"].as_array().map(Vec::len), Some(2));
    assert_eq!(seeded_json["skillGroups"].as_array().map(Vec::len), Some(2));

    // Verify fallback assembly from relational tables when snapshot is removed
    db::table("portfolio_snapshots")
        .filter(col("snapshot_key").eq("public"))
        .delete()
        .await
        .expect("delete snapshot");

    let table_resp = app.get("/api/content").await;
    table_resp.assert_ok();
    let table_json = table_resp.json();
    assert_eq!(table_json["projects"].as_array().map(Vec::len), Some(2));
    assert_eq!(table_json["team"].as_array().map(Vec::len), Some(2));
}

#[laravel::test]
async fn post_contact_validates_and_persists_message(app: Application) {
    // Invalid email
    app.post("/api/contact")
        .json(json!({
            "name": "Budi",
            "email": "invalid-email",
            "subject": "Hello",
            "message": "This is a valid message body.",
            "locale": "en"
        }))
        .await
        .assert_status(400);

    // Short message
    app.post("/api/contact")
        .json(json!({
            "name": "Budi",
            "email": "budi@example.com",
            "subject": "Hello",
            "message": "Too short",
            "locale": "id"
        }))
        .await
        .assert_status(400);

    // Invalid locale
    app.post("/api/contact")
        .json(json!({
            "name": "Budi",
            "email": "budi@example.com",
            "subject": "Hello",
            "message": "This is a valid message body.",
            "locale": "fr"
        }))
        .await
        .assert_status(400);

    // Honeypot triggered -> 200 OK but not persisted
    app.post("/api/contact")
        .json(json!({
            "name": "Bot",
            "email": "bot@example.com",
            "subject": "Spam",
            "message": "Buy cheap things now please.",
            "honeypot": "http://spam.invalid",
            "locale": "en"
        }))
        .await
        .assert_ok()
        .assert_json(json!({ "ok": true }));

    let bot_exists = db::table("contact_messages")
        .filter(col("email").eq("bot@example.com"))
        .exists()
        .await
        .unwrap();
    assert!(!bot_exists);

    // Valid submission -> 201 Created and persisted
    let resp = app
        .post("/api/contact")
        .json(json!({
            "name": "Budi Santoso",
            "email": "budi@example.com",
            "subject": "Project Collaboration",
            "message": "We would love to collaborate on a new Rust + React web platform.",
            "locale": "id"
        }))
        .await;
    resp.assert_status(201);
    let body = resp.json();
    assert_eq!(body["ok"], json!(true));
    let msg_id = body["id"].as_str().expect("id string");
    assert!(msg_id.starts_with("msg-"));

    let saved = db::table("contact_messages")
        .filter(col("external_id").eq(msg_id))
        .exists()
        .await
        .unwrap();
    assert!(saved);
}

#[laravel::test]
async fn admin_endpoints_require_valid_x_admin_token(app: Application) {
    app.get("/api/admin/messages").await.assert_status(401);

    app.get("/api/admin/messages")
        .header("X-Admin-Token", "wrong-token")
        .await
        .assert_status(401);

    app.patch("/api/admin/messages/msg-1")
        .json(json!({ "status": "read" }))
        .await
        .assert_status(401);

    app.put("/api/admin/content")
        .json(json!({ "projects": [] }))
        .await
        .assert_status(401);
}

#[laravel::test]
async fn admin_can_list_and_update_messages_and_log_activity(app: Application) {
    let create_resp = app
        .post("/api/contact")
        .json(json!({
            "name": "Siti Rahma",
            "email": "siti@example.com",
            "subject": "Design System",
            "message": "Interested in building an editorial design system for our team.",
            "locale": "en"
        }))
        .await;
    create_resp.assert_status(201);
    let msg_id = create_resp.json()["id"].as_str().unwrap().to_string();

    // List messages
    let list_resp = app
        .get("/api/admin/messages")
        .header("X-Admin-Token", DEV_ADMIN_TOKEN)
        .await;
    list_resp.assert_ok();
    let list_json = list_resp.json();
    assert_eq!(list_json["total"], json!(1));
    assert_eq!(list_json["messages"][0]["id"], json!(msg_id));

    // Invalid status rejected
    app.patch(format!("/api/admin/messages/{msg_id}"))
        .header("X-Admin-Token", DEV_ADMIN_TOKEN)
        .json(json!({ "status": "invalid-status" }))
        .await
        .assert_status(400);

    // Unknown id returns 404
    app.patch("/api/admin/messages/msg-nonexistent")
        .header("X-Admin-Token", DEV_ADMIN_TOKEN)
        .json(json!({ "status": "read" }))
        .await
        .assert_status(404);

    // Valid update
    let patch_resp = app
        .patch(format!("/api/admin/messages/{msg_id}"))
        .header("X-Admin-Token", DEV_ADMIN_TOKEN)
        .json(json!({
            "status": "replied",
            "internalNote": "Sent proposal deck"
        }))
        .await;
    patch_resp.assert_ok();
    let patch_json = patch_resp.json();
    assert_eq!(patch_json["ok"], json!(true));
    assert_eq!(patch_json["message"]["status"], json!("replied"));
    assert_eq!(patch_json["message"]["internalNote"], json!("Sent proposal deck"));

    // Activity log recorded
    let log_exists = db::table("activity_logs")
        .filter(col("entity").eq("contact_message"))
        .filter(col("entity_id").eq(msg_id.as_str()))
        .exists()
        .await
        .unwrap();
    assert!(log_exists);
}

#[laravel::test]
async fn admin_can_update_content_snapshot_and_log_activity(app: Application) {
    let payload = json!({
        "projects": [
            {
                "id": "proj-custom",
                "title": { "en": "Custom Studio Project", "id": "Proyek Studio Kustom" }
            }
        ],
        "articles": [],
        "certificates": [],
        "testimonials": [],
        "team": [],
        "skillGroups": []
    });

    let put_resp = app
        .put("/api/admin/content")
        .header("X-Admin-Token", DEV_ADMIN_TOKEN)
        .json(payload.clone())
        .await;
    put_resp.assert_ok();
    put_resp.assert_json(json!({ "ok": true, "snapshotKey": "public" }));

    // GET /api/content returns updated snapshot
    let get_resp = app.get("/api/content").await;
    get_resp.assert_ok();
    assert_eq!(get_resp.json()["projects"][0]["id"], json!("proj-custom"));

    // Activity log recorded
    let log_exists = db::table("activity_logs")
        .filter(col("entity").eq("portfolio_snapshot"))
        .filter(col("action").eq("publish"))
        .exists()
        .await
        .unwrap();
    assert!(log_exists);
}
