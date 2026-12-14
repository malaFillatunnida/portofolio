use laravel::config;
use laravel::config::cors::{Allowed, Cors};
use laravel::time::ToSpan;

#[config::section]
fn cors() -> Cors {
    let app_env = std::env::var("APP_ENV").unwrap_or_else(|_| "local".to_owned());
    let is_production = app_env.eq_ignore_ascii_case("production");

    let mut origins = vec![
        "https://fillscode.tech".to_owned(),
        "https://www.fillscode.tech".to_owned(),
    ];

    if let Ok(app_url) = std::env::var("APP_URL") {
        let trimmed = app_url.trim().trim_end_matches('/').to_owned();
        if !trimmed.is_empty() && !origins.contains(&trimmed) {
            origins.push(trimmed);
        }
    }

    if !is_production {
        for dev_origin in [
            "http://localhost:8000",
            "http://127.0.0.1:8000",
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
        ] {
            let s = dev_origin.to_owned();
            if !origins.contains(&s) {
                origins.push(s);
            }
        }
    }

    Cors {
        paths: vec!["api/*".to_owned()],
        methods: Allowed::only(["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]),
        origins: Allowed::only(origins),
        origin_patterns: Vec::new(),
        headers: Allowed::only([
            "content-type",
            "authorization",
            "x-admin-token",
            "x-requested-with",
            "accept",
            "origin",
        ]),
        exposed_headers: Vec::new(),
        max_age: Some(0.seconds().into()),
        credentials: false,
    }
}
