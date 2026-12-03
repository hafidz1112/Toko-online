use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::{Deserialize, Serialize};

use crate::models::Shoe;

pub const CART_SESSION_KEY: &str = "cart";

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct CartEntry {
    pub shoe_id: i64,
    pub size: String,
    pub quantity: i32,
}

#[derive(Serialize)]
pub struct CartItemView {
    pub shoe: Shoe,
    pub size: String,
    pub quantity: i32,
    pub subtotal: Decimal,
}

#[laravel::input]
#[validate(anyone)]
pub struct AddToCart {
    #[validate(required, exists(Shoe::id))]
    pub shoe_id: i64,
    #[validate(required, max_length(20))]
    pub size: String,
    #[validate(required, min_value(1), max_value(20))]
    pub quantity: i32,
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateCartItem {
    #[validate(required, max_length(20))]
    pub size: String,
    #[validate(required, min_value(1), max_value(20))]
    pub quantity: i32,
}

pub fn read_cart(session: &Session) -> Vec<CartEntry> {
    session.get::<Vec<CartEntry>>(CART_SESSION_KEY).unwrap_or_default()
}

pub async fn build_cart_view(session: &Session) -> laravel::Result<(Vec<CartItemView>, Decimal)> {
    let entries = read_cart(session);
    if entries.is_empty() {
        return Ok((Vec::new(), Decimal::from(0)));
    }

    let shoe_ids: Vec<i64> = entries.iter().map(|entry| entry.shoe_id).collect();
    let shoes: HashMap<i64, Shoe> = Shoe::query()
        .with(Shoe::category)
        .filter(Shoe::id.is_in(shoe_ids) & Shoe::is_published.eq(true))
        .get()
        .await?
        .into_iter()
        .map(|shoe| (shoe.id, shoe))
        .collect();

    let mut items = Vec::new();
    let mut total = Decimal::from(0);

    for entry in entries {
        if let Some(shoe) = shoes.get(&entry.shoe_id) {
            let quantity = entry.quantity.min(shoe.stock.max(0));
            if quantity <= 0 {
                continue;
            }
            let subtotal = (&shoe.price * &Decimal::from(quantity)).round(2);
            total = (&total + &subtotal).round(2);
            items.push(CartItemView {
                shoe: shoe.clone(),
                size: entry.size,
                quantity,
                subtotal,
            });
        }
    }

    Ok((items, total))
}

pub async fn index(session: Session) -> laravel::Result<Page> {
    let (items, total) = build_cart_view(&session).await?;

    Ok(inertia::render(
        "Store/Cart",
        props! {
            items,
            total,
        },
    ))
}

pub async fn store(session: Session, Valid(form): Valid<AddToCart>) -> laravel::Result<Redirect> {
    let shoe = Shoe::query()
        .filter(Shoe::id.eq(form.shoe_id) & Shoe::is_published.eq(true))
        .first_or_fail()
        .await?;

    let valid_sizes = shoe.size_list();
    if !valid_sizes.iter().any(|size| size == form.size.trim()) {
        invalid!(size => "Ukuran yang dipilih tidak tersedia.");
    }

    let mut entries = read_cart(&session);
    let trimmed_size = form.size.trim().to_owned();

    let existing_qty = entries
        .iter()
        .find(|entry| entry.shoe_id == shoe.id && entry.size == trimmed_size)
        .map_or(0, |entry| entry.quantity);

    let desired_qty = existing_qty + form.quantity;
    if desired_qty > shoe.stock {
        invalid!(quantity => format!("Stok tersisa hanya {} pasang.", shoe.stock));
    }

    if let Some(existing) = entries
        .iter_mut()
        .find(|entry| entry.shoe_id == shoe.id && entry.size == trimmed_size)
    {
        existing.quantity = desired_qty;
    } else {
        entries.push(CartEntry {
            shoe_id: shoe.id,
            size: trimmed_size,
            quantity: form.quantity,
        });
    }

    session.put(CART_SESSION_KEY, entries);
    inertia::flash("toast", format!("{} ditambahkan ke keranjang.", shoe.name))?;

    Ok(Redirect::back())
}

pub async fn update(session: Session, shoe: Shoe, Valid(form): Valid<UpdateCartItem>) -> laravel::Result<Redirect> {
    if form.quantity > shoe.stock {
        invalid!(quantity => format!("Stok tersisa hanya {} pasang.", shoe.stock));
    }

    let mut entries = read_cart(&session);
    if let Some(entry) = entries
        .iter_mut()
        .find(|entry| entry.shoe_id == shoe.id && entry.size == form.size.trim())
    {
        entry.quantity = form.quantity;
    }

    session.put(CART_SESSION_KEY, entries);
    inertia::flash("toast", "Jumlah pesanan diperbarui.")?;

    Ok(Redirect::back())
}

pub async fn destroy(session: Session, Params((shoe_id, size)): Params<(i64, String)>) -> laravel::Result<Redirect> {
    let mut entries = read_cart(&session);
    entries.retain(|entry| !(entry.shoe_id == shoe_id && entry.size == size));

    session.put(CART_SESSION_KEY, entries);
    inertia::flash("toast", "Item dihapus dari keranjang.")?;

    Ok(Redirect::back())
}
