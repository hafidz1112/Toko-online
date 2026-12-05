use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;
use laravel::routing::{Action, resource};

use crate::http::handlers::admin::{categories, contents, dashboard, orders as admin_orders, shoes};
use crate::http::handlers::{auth, cart, orders, storefront};
use crate::http::middleware::require_admin;

pub fn routes(route: &mut Router) {
    // Public storefront
    route.get("/", storefront::index);
    route.get("/catalog", storefront::catalog);
    route.get("/shoes/{shoe:slug}", storefront::show);

    // Shopping cart & checkout
    route.get("/cart", cart::index);
    route.post("/cart", cart::store);
    route.patch("/cart/{shoe}", cart::update);
    route.delete("/cart/{shoe}/{size}", cart::destroy);

    route.get("/checkout", orders::create);
    route.post("/checkout", orders::store);
    route.get("/orders/{order:order_number}", orders::show);

    // Guest-only auth pages
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });

    // Authenticated customer routes
    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);
        route.get("/my-orders", orders::index);
    });

    // Admin dashboard & content management
    route
        .prefix("/admin")
        .middleware((Authenticate, require_admin))
        .group(|route| {
            route.get("/", dashboard::show);

            resource!(shoes).except([Action::Show]);
            resource!(categories::{index, store, update, destroy});
            resource!(contents::{index, store, update, destroy});

            route.get("/orders", admin_orders::index);
            route.get("/orders/{order}", admin_orders::show);
            route.put("/orders/{order}", admin_orders::update);
            route.patch("/orders/{order}", admin_orders::update);
        });

    route.fallback(async || laravel::abort(404));
}
