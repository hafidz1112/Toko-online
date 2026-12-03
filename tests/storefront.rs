use app::models::{Category, Shoe, StoreContent};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn storefront_renders_only_published_shoes_and_active_contents(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let category = Category::factory().create().await?;
    let published = create!(Shoe::factory() {
        category: &category,
        name: "AeroStride Test",
        slug: "aerostride-test",
        is_published: true,
        is_featured: true,
    })
    .await?;

    let _draft = create!(Shoe::factory() {
        category: &category,
        name: "Hidden Draft Shoe",
        slug: "hidden-draft-shoe",
        is_published: false,
    })
    .await?;

    let _hero = create!(StoreContent::factory() {
        section_key: "hero",
        title: "Promo Sepatu Uji",
        is_active: true,
    })
    .await?;

    let _inactive = create!(StoreContent::factory() {
        section_key: "hidden_promo",
        title: "Konten Nonaktif",
        is_active: false,
    })
    .await?;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has("shoes")
        .equals("contents.hero.title", "Promo Sepatu Uji")
        .missing("contents.hidden_promo")
        .has_count("shoes.data", 1)
        .equals("shoes.data.0.id", published.id);

    Ok(())
}

#[laravel::test]
async fn storefront_filters_by_category_and_search(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let running = create!(Category::factory() {
        name: "Running",
        slug: "running",
    })
    .await?;

    let trail = create!(Category::factory() {
        name: "Trail",
        slug: "trail",
    })
    .await?;

    let runner = create!(Shoe::factory() {
        category: &running,
        name: "Velocity Runner",
        slug: "velocity-runner",
        is_published: true,
    })
    .await?;

    let _hiker = create!(Shoe::factory() {
        category: &trail,
        name: "Summit Hiker",
        slug: "summit-hiker",
        is_published: true,
    })
    .await?;

    app.get("/?category=running&search=Velocity")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has_count("shoes.data", 1)
        .equals("shoes.data.0.id", runner.id);

    Ok(())
}

#[laravel::test]
async fn shoe_detail_shows_published_and_hides_draft_for_guests(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let category = Category::factory().create().await?;
    let published = create!(Shoe::factory() {
        category: &category,
        slug: "public-runner",
        is_published: true,
    })
    .await?;

    let draft = create!(Shoe::factory() {
        category: &category,
        slug: "secret-draft",
        is_published: false,
    })
    .await?;

    app.get(format!("/shoes/{}", published.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Show")
        .equals("shoe.id", published.id);

    app.get(format!("/shoes/{}", draft.slug)).await.assert_not_found();

    Ok(())
}
