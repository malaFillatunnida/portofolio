use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::portfolio;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));
    route.get("/content", portfolio::get_content);
    route.post("/contact", portfolio::submit_contact);

    route.fallback(async || laravel::abort(404));
}
