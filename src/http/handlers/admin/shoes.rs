use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::http::handlers::admin;
use crate::models::{Category, Shoe, ShoePolicy};

#[laravel::query]
#[derive(Serialize)]
pub struct AdminShoeFilters {
    #[validate(max_length(100))]
    pub search: Option<String>,
    #[validate(min_value(1))]
    pub category_id: Option<i64>,
    #[validate(one_of("all", "published", "draft", "low_stock"))]
    pub status: Option<String>,
}

#[laravel::input]
#[validate(authorize(ShoePolicy::manage))]
pub struct StoreShoe {
    #[validate(required, exists(Category::id))]
    pub category_id: i64,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(255))]
    pub slug: Option<String>,
    #[validate(required, max_length(120))]
    pub brand: String,
    #[transform(uppercase)]
    #[validate(required, max_length(80), unique(Shoe::sku))]
    pub sku: String,
    #[validate(required, min_value(1))]
    pub price: Decimal,
    #[validate(min_value(1))]
    pub compare_at_price: Option<Decimal>,
    #[validate(required, min_value(0))]
    pub stock: i32,
    #[validate(required, max_length(255))]
    pub sizes: String,
    #[validate(required, max_length(120))]
    pub color: String,
    #[validate(image, max_kilobytes(4096))]
    pub image: Option<UploadedFile>,
    #[validate(max_length(500))]
    pub image_url: Option<String>,
    #[validate(required, max_length(5000))]
    pub description: String,
    #[serde(default)]
    pub is_featured: bool,
    #[serde(default)]
    pub is_published: bool,
}

#[laravel::input]
#[validate(authorize(ShoePolicy::manage))]
pub struct UpdateShoe {
    #[validate(required, exists(Category::id))]
    pub category_id: i64,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(255))]
    pub slug: Option<String>,
    #[validate(required, max_length(120))]
    pub brand: String,
    #[transform(uppercase)]
    #[validate(required, max_length(80), unique(Shoe::sku, ignore = route("shoe")))]
    pub sku: String,
    #[validate(required, min_value(1))]
    pub price: Decimal,
    #[validate(min_value(1))]
    pub compare_at_price: Option<Decimal>,
    #[validate(required, min_value(0))]
    pub stock: i32,
    #[validate(required, max_length(255))]
    pub sizes: String,
    #[validate(required, max_length(120))]
    pub color: String,
    #[validate(image, max_kilobytes(4096))]
    pub image: Option<UploadedFile>,
    #[validate(max_length(500))]
    pub image_url: Option<String>,
    #[validate(required, max_length(5000))]
    pub description: String,
    #[serde(default)]
    pub is_featured: bool,
    #[serde(default)]
    pub is_published: bool,
}

fn resolve_slug(requested: Option<&str>, name: &str) -> String {
    match requested.map(str::trim).filter(|value| !value.is_empty()) {
        Some(value) => value.slug(),
        None => name.slug(),
    }
}

pub async fn index(Query(filters): Query<AdminShoeFilters>) -> laravel::Result<Page> {
    let categories = Category::query()
        .order_by(Category::sort_order)
        .order_by(Category::name)
        .get()
        .await?;

    let mut query = Shoe::query()
        .with(Shoe::category)
        .filter(filters.category_id.map(|id| Shoe::category_id.eq(id)))
        .filter(
            filters
                .search
                .as_ref()
                .map(|term| Shoe::name.contains(term) | Shoe::brand.contains(term) | Shoe::sku.contains(term)),
        );

    query = match filters.status.as_deref() {
        Some("published") => query.filter(Shoe::is_published.eq(true)),
        Some("draft") => query.filter(Shoe::is_published.eq(false)),
        Some("low_stock") => query.filter(Shoe::stock.le(5)),
        _ => query,
    };

    let shoes = query.order_by(Shoe::id.desc()).paginate(10).await?.appends(&filters);

    Ok(inertia::render(
        "Admin/Shoes/Index",
        props! {
            shoes,
            categories,
            filters,
        },
    ))
}

pub async fn create() -> laravel::Result<Page> {
    let categories = Category::query()
        .order_by(Category::sort_order)
        .order_by(Category::name)
        .get()
        .await?;

    Ok(inertia::render(
        "Admin/Shoes/Form",
        props! {
            shoe => None::<Shoe>,
            categories,
        },
    ))
}

pub async fn store(Valid(form): Valid<StoreShoe>) -> laravel::Result<Redirect> {
    let slug = resolve_slug(form.slug.as_deref(), &form.name);
    if Shoe::query().filter(Shoe::slug.eq(&slug)).exists().await? {
        invalid!(slug => "Slug sepatu sudah digunakan, silakan gunakan slug lain.");
    }

    let image_url = match form.image {
        Some(file) => {
            let stored = file.store("shoes").disk("public").await?;
            Some(format!("/storage/{stored}"))
        }
        None => form.image_url.clone(),
    };

    let shoe = create!(Shoe {
        category_id: form.category_id,
        name: &form.name,
        slug,
        brand: &form.brand,
        sku: &form.sku,
        price: form.price,
        compare_at_price: form.compare_at_price,
        stock: form.stock,
        sizes: &form.sizes,
        color: &form.color,
        image_url,
        description: &form.description,
        is_featured: form.is_featured,
        is_published: form.is_published,
    })
    .await?;

    inertia::flash("toast", format!("Sepatu \"{}\" berhasil ditambahkan.", shoe.name))?;

    Ok(redirect!(admin::shoes::index))
}

pub async fn edit(shoe: Shoe) -> laravel::Result<Page> {
    let categories = Category::query()
        .order_by(Category::sort_order)
        .order_by(Category::name)
        .get()
        .await?;

    Ok(inertia::render(
        "Admin/Shoes/Form",
        props! {
            shoe => Some(shoe),
            categories,
        },
    ))
}

pub async fn update(mut shoe: Shoe, Valid(form): Valid<UpdateShoe>) -> laravel::Result<Redirect> {
    let slug = resolve_slug(form.slug.as_deref(), &form.name);
    if Shoe::query()
        .filter(Shoe::slug.eq(&slug) & Shoe::id.ne(shoe.id))
        .exists()
        .await?
    {
        invalid!(slug => "Slug sepatu sudah digunakan oleh produk lain.");
    }

    let image_url = match form.image {
        Some(file) => {
            let stored = file.store("shoes").disk("public").await?;
            Some(format!("/storage/{stored}"))
        }
        None => form.image_url.clone().or_else(|| shoe.image_url.clone()),
    };

    update!(shoe {
        category_id: form.category_id,
        name: &form.name,
        slug,
        brand: &form.brand,
        sku: &form.sku,
        price: form.price,
        compare_at_price: form.compare_at_price,
        stock: form.stock,
        sizes: &form.sizes,
        color: &form.color,
        image_url,
        description: &form.description,
        is_featured: form.is_featured,
        is_published: form.is_published,
    })
    .await?;

    inertia::flash("toast", format!("Sepatu \"{}\" berhasil diperbarui.", shoe.name))?;

    Ok(redirect!(admin::shoes::index))
}

pub async fn destroy(shoe: Shoe) -> laravel::Result<Redirect> {
    let name = shoe.name.clone();
    shoe.delete().await?;

    inertia::flash("toast", format!("Sepatu \"{name}\" berhasil dihapus."))?;

    Ok(redirect!(admin::shoes::index))
}
