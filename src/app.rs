use std::env;

use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::models::User;
use crate::routes;

fn extract_host(value: &str) -> Option<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() {
        return None;
    }

    let authority = trimmed.split_once("://").map_or(trimmed, |(_, rest)| rest);
    let authority = authority.split(['/', '?', '#']).next().unwrap_or_default();
    let host = authority.split(':').next().unwrap_or_default().trim();

    if host.is_empty() { None } else { Some(host.to_owned()) }
}

fn collect_trusted_hosts(app_url: &str) -> Option<Vec<String>> {
    let custom_hosts = env::var("APP_TRUSTED_HOSTS").ok();
    let vercel_flag = env::var("VERCEL").ok();
    let vercel_vars = [
        env::var("VERCEL_URL").ok(),
        env::var("VERCEL_BRANCH_URL").ok(),
        env::var("VERCEL_PROJECT_PRODUCTION_URL").ok(),
    ];

    let has_override = custom_hosts.as_deref().is_some_and(|v| !v.trim().is_empty())
        || vercel_flag.is_some()
        || vercel_vars.iter().any(Option::is_some);

    if !has_override {
        return None;
    }

    let mut hosts = Vec::new();

    if let Some(app_host) = extract_host(app_url) {
        hosts.push(format!("*.{app_host}"));
        hosts.push(app_host);
    }

    if vercel_flag.is_some() || vercel_vars.iter().any(Option::is_some) {
        hosts.push("*.vercel.app".to_owned());
    }

    for var in vercel_vars.into_iter().flatten() {
        if let Some(host) = extract_host(&var) {
            hosts.push(host);
        }
    }

    if let Some(list) = custom_hosts {
        for item in list.split(',') {
            let trimmed = item.trim();
            if trimmed == "*" {
                return Some(vec!["*".to_owned()]);
            }
            if let Some(host) = extract_host(trimmed) {
                hosts.push(host);
            }
        }
    }

    Some(hosts)
}

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(laravel::db::migrations!("database/migrations"))
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, config| {
            middleware.trust_proxies(["*"]);
            if let Some(hosts) = collect_trusted_hosts(&config.app.url) {
                middleware.trust_hosts(hosts);
            }
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
