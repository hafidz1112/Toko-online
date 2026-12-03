use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{StoreContent, StoreContentPolicy};

#[laravel::input]
#[validate(authorize(StoreContentPolicy::manage))]
pub struct StoreContentInput {
    #[transform(lowercase)]
    #[validate(required, max_length(80), alpha_dash, unique(StoreContent::section_key))]
    pub section_key: String,
    #[validate(max_length(120))]
    pub badge: Option<String>,
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(max_length(2000))]
    pub subtitle: Option<String>,
    #[validate(max_length(100))]
    pub cta_label: Option<String>,
    #[validate(max_length(255))]
    pub cta_href: Option<String>,
    #[validate(image, max_kilobytes(4096))]
    pub image: Option<UploadedFile>,
    #[validate(max_length(500))]
    pub image_url: Option<String>,
    #[serde(default)]
    pub is_active: bool,
    #[validate(required, min_value(0))]
    pub sort_order: i32,
}

#[laravel::input]
#[validate(authorize(StoreContentPolicy::manage))]
pub struct UpdateContentInput {
    #[validate(max_length(120))]
    pub badge: Option<String>,
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(max_length(2000))]
    pub subtitle: Option<String>,
    #[validate(max_length(100))]
    pub cta_label: Option<String>,
    #[validate(max_length(255))]
    pub cta_href: Option<String>,
    #[validate(image, max_kilobytes(4096))]
    pub image: Option<UploadedFile>,
    #[validate(max_length(500))]
    pub image_url: Option<String>,
    #[serde(default)]
    pub is_active: bool,
    #[validate(required, min_value(0))]
    pub sort_order: i32,
}

pub async fn index() -> laravel::Result<Page> {
    let contents = StoreContent::query()
        .order_by(StoreContent::sort_order)
        .order_by(StoreContent::id)
        .get()
        .await?;

    Ok(inertia::render("Admin/Contents/Index", props! { contents }))
}

pub async fn store(Valid(form): Valid<StoreContentInput>) -> laravel::Result<Redirect> {
    let image_url = match form.image {
        Some(file) => {
            let stored = file.store("contents").disk("public").await?;
            Some(format!("/storage/{stored}"))
        }
        None => form.image_url.clone(),
    };

    let content = create!(StoreContent {
        section_key: &form.section_key,
        badge: form.badge.as_deref(),
        title: &form.title,
        subtitle: form.subtitle.as_deref(),
        cta_label: form.cta_label.as_deref(),
        cta_href: form.cta_href.as_deref(),
        image_url,
        is_active: form.is_active,
        sort_order: form.sort_order,
    })
    .await?;

    inertia::flash("toast", format!("Konten \"{}\" berhasil ditambahkan.", content.title))?;

    Ok(Redirect::back())
}

pub async fn update(Params(id): Params<i64>, Valid(form): Valid<UpdateContentInput>) -> laravel::Result<Redirect> {
    let mut content = StoreContent::find_or_fail(id).await?;

    let image_url = match form.image {
        Some(file) => {
            let stored = file.store("contents").disk("public").await?;
            Some(format!("/storage/{stored}"))
        }
        None => form.image_url.clone().or_else(|| content.image_url.clone()),
    };

    update!(content {
        badge: form.badge.as_deref(),
        title: &form.title,
        subtitle: form.subtitle.as_deref(),
        cta_label: form.cta_label.as_deref(),
        cta_href: form.cta_href.as_deref(),
        image_url,
        is_active: form.is_active,
        sort_order: form.sort_order,
    })
    .await?;

    inertia::flash(
        "toast",
        format!("Konten \"{}\" berhasil diperbarui.", content.section_key),
    )?;

    Ok(Redirect::back())
}

pub async fn destroy(Params(id): Params<i64>) -> laravel::Result<Redirect> {
    let content = StoreContent::find_or_fail(id).await?;
    let key = content.section_key.clone();
    content.delete().await?;

    inertia::flash("toast", format!("Konten \"{key}\" berhasil dihapus."))?;

    Ok(Redirect::back())
}
