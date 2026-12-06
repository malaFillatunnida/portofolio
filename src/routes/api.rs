use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::portfolio;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));
    route.get("/content", portfolio::get_content);
    route.post("/contact", portfolio::submit_contact);

    route.post("/admin/login", portfolio::admin_login);
    route.post("/admin/verify-totp", portfolio::admin_verify_totp);
    route.get("/admin/me", portfolio::admin_me);
    route.post("/admin/logout", portfolio::admin_logout);
    route.get("/admin/messages", portfolio::admin_list_messages);
    route.patch("/admin/messages/{id}", portfolio::admin_update_message);
    route.put("/admin/content", portfolio::admin_update_content);

    route.fallback(async || laravel::abort(404));
}
