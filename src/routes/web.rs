use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::portfolio;

pub fn routes(route: &mut Router) {
    route.get("/robots.txt", portfolio::robots_txt);
    route.get("/sitemap.xml", portfolio::sitemap_xml);

    route.get("/", portfolio::home);
    route.get("/en", portfolio::home);
    route.get("/id", portfolio::home);
    route.get("/projects/{slug}", portfolio::home);
    route.get("/{locale}/projects/{slug}", portfolio::home);
    route.get("/articles", portfolio::home);
    route.get("/{locale}/articles", portfolio::home);
    route.get("/articles/{slug}", portfolio::home);
    route.get("/{locale}/articles/{slug}", portfolio::home);
    route.get("/certificates", portfolio::home);
    route.get("/{locale}/certificates", portfolio::home);
    route.get("/admin", portfolio::home);

    route
        .fallback(portfolio::home)
        .without_middleware::<PreventRequestForgery>();
}
