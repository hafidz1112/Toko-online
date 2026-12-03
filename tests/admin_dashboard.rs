use app::models::{Category, Order, OrderItem, OrderStatus, Shoe, StoreContent, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_and_regular_users_cannot_access_admin_panel(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let customer = User::factory().create().await?;

    app.get("/admin").await.assert_redirect_to("/login");

    app.get("/admin").acting_as(&customer).await.assert_forbidden();

    app.post("/admin/categories")
        .acting_as(&customer)
        .form([("name", "Sneakers"), ("sort_order", "1")])
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admin_can_create_update_and_delete_shoes(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let admin = User::factory().admin().create().await?;
    let category = Category::factory().create().await?;

    app.get("/admin")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Dashboard")
        .has("stats");

    app.post("/admin/shoes")
        .acting_as(&admin)
        .form([
            ("category_id", category.id.to_string()),
            ("name", "Nimbus Pro V2".to_owned()),
            ("slug", "".to_owned()),
            ("brand", "AeroRun".to_owned()),
            ("sku", "ar-np-99".to_owned()),
            ("price", "1750000".to_owned()),
            ("stock", "12".to_owned()),
            ("sizes", "40, 41, 42".to_owned()),
            ("color", "Cobalt".to_owned()),
            ("description", "Sepatu lari ringan untuk latihan harian.".to_owned()),
            ("is_featured", "1".to_owned()),
            ("is_published", "1".to_owned()),
        ])
        .await
        .assert_redirect_to("/admin/shoes");

    let shoe = Shoe::first_where(Shoe::sku.eq("AR-NP-99"))
        .await?
        .expect("shoe should exist");

    assert_eq!(shoe.slug, "nimbus-pro-v2");
    assert!(shoe.is_featured);
    assert!(shoe.is_published);

    app.put(format!("/admin/shoes/{}", shoe.id))
        .acting_as(&admin)
        .form([
            ("category_id", category.id.to_string()),
            ("name", "Nimbus Pro V3".to_owned()),
            ("slug", "nimbus-pro-v3".to_owned()),
            ("brand", "AeroRun".to_owned()),
            ("sku", "AR-NP-99".to_owned()),
            ("price", "1850000".to_owned()),
            ("stock", "20".to_owned()),
            ("sizes", "40, 41, 42, 43".to_owned()),
            ("color", "Obsidian".to_owned()),
            ("description", "Versi pembaruan dengan sol lebih empuk.".to_owned()),
            ("is_published", "1".to_owned()),
        ])
        .await
        .assert_redirect_to("/admin/shoes");

    let updated = Shoe::find_or_fail(shoe.id).await?;
    assert_eq!(updated.name, "Nimbus Pro V3");
    assert_eq!(updated.stock, 20);

    app.delete(format!("/admin/shoes/{}", shoe.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/shoes");

    app.assert_model_missing(&updated).await;

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_storefront_contents_and_see_changes_live(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let admin = User::factory().admin().create().await?;
    let hero = create!(StoreContent::factory() {
        section_key: "hero",
        title: "Judul Lama",
        is_active: true,
    })
    .await?;

    app.put(format!("/admin/contents/{}", hero.id))
        .acting_as(&admin)
        .form([
            ("badge", "Edisi Baru"),
            ("title", "Koleksi Sepatu 2026 Telah Tiba"),
            ("subtitle", "Diskon spesial peluncuran perdana."),
            ("cta_label", "Belanja Sekarang"),
            ("cta_href", "/#katalog"),
            ("is_active", "1"),
            ("sort_order", "1"),
        ])
        .await
        .assert_redirect();

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("contents.hero.title", "Koleksi Sepatu 2026 Telah Tiba");

    Ok(())
}

#[laravel::test]
async fn admin_cancelling_order_restores_shoe_stock(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let admin = User::factory().admin().create().await?;
    let category = Category::factory().create().await?;
    let shoe = create!(Shoe::factory() {
        category: &category,
        stock: 5,
    })
    .await?;

    let order = create!(Order::factory() {
        status: OrderStatus::Pending,
    })
    .await?;

    create!(OrderItem::factory() {
        order: &order,
        shoe_id: Some(shoe.id),
        quantity: 3,
    })
    .await?;

    app.patch(format!("/admin/orders/{}", order.id))
        .acting_as(&admin)
        .form([("status", "cancelled")])
        .await
        .assert_redirect();

    let updated_order = Order::find_or_fail(order.id).await?;
    assert_eq!(updated_order.status, OrderStatus::Cancelled);

    let updated_shoe = Shoe::find_or_fail(shoe.id).await?;
    assert_eq!(updated_shoe.stock, 8);

    Ok(())
}
