use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::http::handlers::cart::{CART_SESSION_KEY, CartEntry};
use crate::models::User;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let cart_count: i32 = if user.is_some() {
            request
                .session()
                .ok()
                .and_then(|session| session.get::<Vec<CartEntry>>(CART_SESSION_KEY))
                .map(|entries| entries.into_iter().map(|entry| entry.quantity).sum())
                .unwrap_or(0)
        } else {
            0
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            "auth.user" => user,
            cartCount => cart_count,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
