use std::collections::BTreeMap;

use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Category, Shoe, StoreContent, User};

#[laravel::query]
#[derive(Serialize)]
pub struct CatalogFilters {
    #[validate(max_length(100))]
    pub search: Option<String>,
    #[validate(max_length(100))]
    pub category: Option<String>,
    #[validate(one_of("newest", "price_asc", "price_desc"))]
    pub sort: Option<String>,
}

pub async fn index(Query(filters): Query<CatalogFilters>) -> laravel::Result<Page> {
    let categories = Category::query()
        .order_by(Category::sort_order)
        .order_by(Category::name)
        .get()
        .await?;

    let active_category = match &filters.category {
        Some(slug) => Category::first_where(Category::slug.eq(slug.as_str())).await?,
        None => None,
    };

    let featured_shoes = Shoe::query()
        .with(Shoe::category)
        .filter(Shoe::is_published.eq(true) & Shoe::is_featured.eq(true))
        .order_by(Shoe::id.desc())
        .limit(4)
        .get()
        .await?;

    let mut shoes_query = Shoe::query()
        .with(Shoe::category)
        .filter(Shoe::is_published.eq(true))
        .filter(active_category.as_ref().map(|cat| Shoe::category_id.eq(cat.id)))
        .filter(
            filters
                .search
                .as_ref()
                .map(|term| Shoe::name.contains(term) | Shoe::brand.contains(term) | Shoe::color.contains(term)),
        );

    shoes_query = match filters.sort.as_deref() {
        Some("price_asc") => shoes_query.order_by(Shoe::price.asc()).order_by(Shoe::id.desc()),
        Some("price_desc") => shoes_query.order_by(Shoe::price.desc()).order_by(Shoe::id.desc()),
        _ => shoes_query.order_by(Shoe::id.desc()),
    };

    let shoes = shoes_query.paginate(8).await?.appends(&filters);

    let contents_list = StoreContent::query()
        .filter(StoreContent::is_active.eq(true))
        .order_by(StoreContent::sort_order)
        .order_by(StoreContent::id)
        .get()
        .await?;

    let contents: BTreeMap<String, StoreContent> = contents_list
        .into_iter()
        .map(|item| (item.section_key.clone(), item))
        .collect();

    Ok(inertia::render(
        "Store/Index",
        props! {
            categories,
            featuredShoes => featured_shoes,
            shoes,
            contents,
            filters,
        },
    ))
}

pub async fn show(auth: Auth<User>, shoe: Shoe) -> laravel::Result<Page> {
    let is_admin = auth.user().await?.is_some_and(|user| user.is_admin);
    laravel::abort_if(!shoe.is_published && !is_admin, 404)?;

    let mut shoe = shoe;
    shoe.load(Shoe::category).await?;

    let related_shoes = Shoe::query()
        .with(Shoe::category)
        .filter(Shoe::is_published.eq(true) & Shoe::category_id.eq(shoe.category_id) & Shoe::id.ne(shoe.id))
        .order_by(Shoe::id.desc())
        .limit(4)
        .get()
        .await?;

    Ok(inertia::render(
        "Store/Show",
        props! {
            shoe,
            relatedShoes => related_shoes,
        },
    ))
}
