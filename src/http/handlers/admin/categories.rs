use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Category, CategoryPolicy, Shoe};

#[laravel::input]
#[validate(authorize(CategoryPolicy::manage))]
pub struct StoreCategory {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(max_length(120))]
    pub slug: Option<String>,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[validate(required, min_value(0))]
    pub sort_order: i32,
}

#[laravel::input]
#[validate(authorize(CategoryPolicy::manage))]
pub struct UpdateCategory {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(max_length(120))]
    pub slug: Option<String>,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[validate(required, min_value(0))]
    pub sort_order: i32,
}

fn resolve_slug(requested: Option<&str>, name: &str) -> String {
    match requested.map(str::trim).filter(|value| !value.is_empty()) {
        Some(value) => value.slug(),
        None => name.slug(),
    }
}

pub async fn index() -> laravel::Result<Page> {
    let categories = Category::query()
        .with_count(Category::shoes)
        .order_by(Category::sort_order)
        .order_by(Category::name)
        .get()
        .await?;

    Ok(inertia::render("Admin/Categories/Index", props! { categories }))
}

pub async fn store(Valid(form): Valid<StoreCategory>) -> laravel::Result<Redirect> {
    let slug = resolve_slug(form.slug.as_deref(), &form.name);
    if Category::query().filter(Category::slug.eq(&slug)).exists().await? {
        invalid!(slug => "Slug kategori sudah digunakan.");
    }

    let category = create!(Category {
        name: &form.name,
        slug,
        description: form.description.as_deref(),
        sort_order: form.sort_order,
    })
    .await?;

    inertia::flash("toast", format!("Kategori \"{}\" berhasil ditambahkan.", category.name))?;

    Ok(Redirect::back())
}

pub async fn update(mut category: Category, Valid(form): Valid<UpdateCategory>) -> laravel::Result<Redirect> {
    let slug = resolve_slug(form.slug.as_deref(), &form.name);
    if Category::query()
        .filter(Category::slug.eq(&slug) & Category::id.ne(category.id))
        .exists()
        .await?
    {
        invalid!(slug => "Slug kategori sudah digunakan.");
    }

    update!(category {
        name: &form.name,
        slug,
        description: form.description.as_deref(),
        sort_order: form.sort_order,
    })
    .await?;

    inertia::flash("toast", format!("Kategori \"{}\" berhasil diperbarui.", category.name))?;

    Ok(Redirect::back())
}

pub async fn destroy(category: Category) -> laravel::Result<Redirect> {
    let has_shoes = Shoe::query().filter(Shoe::category_id.eq(category.id)).exists().await?;

    if has_shoes {
        inertia::flash(
            "error",
            "Kategori tidak dapat dihapus karena masih memiliki produk sepatu.",
        )?;
        return Ok(Redirect::back());
    }

    let name = category.name.clone();
    category.delete().await?;

    inertia::flash("toast", format!("Kategori \"{name}\" berhasil dihapus."))?;

    Ok(Redirect::back())
}
