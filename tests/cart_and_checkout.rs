use app::models::{Category, Order, Shoe};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn customers_can_add_to_cart_and_place_an_order(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let category = Category::factory().create().await?;
    let shoe = create!(Shoe::factory() {
        category: &category,
        name: "Checkout Runner",
        slug: "checkout-runner",
        price: "1500000.00".parse::<laravel::numeric::Decimal>()?,
        stock: 10,
        sizes: "40, 41, 42",
        is_published: true,
    })
    .await?;

    let add_response = app
        .post("/cart")
        .form([
            ("shoe_id", shoe.id.to_string()),
            ("size", "42".to_owned()),
            ("quantity", "2".to_owned()),
        ])
        .await;

    add_response.assert_redirect();

    app.get("/cart")
        .with_cookies_from(&add_response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Cart")
        .has_count("items", 1);

    let checkout_response = app
        .post("/checkout")
        .with_cookies_from(&add_response)
        .form([
            ("customer_name", "Budi Santoso"),
            ("customer_email", "budi@example.com"),
            ("customer_phone", "08123456789"),
            ("shipping_address", "Jl. Sudirman No. 10, Jakarta"),
        ])
        .await;

    checkout_response.assert_redirect();

    let order = Order::query()
        .filter(Order::customer_email.eq("budi@example.com"))
        .first()
        .await?
        .expect("order should be created");

    assert_eq!(order.total_amount, "3000000.00".parse::<laravel::numeric::Decimal>()?);

    app.assert_database_has(
        "order_items",
        json!({
            "order_id": order.id,
            "shoe_id": shoe.id,
            "size": "42",
            "quantity": 2,
        }),
    )
    .await;

    let updated_shoe = Shoe::find_or_fail(shoe.id).await?;
    assert_eq!(updated_shoe.stock, 8);

    Ok(())
}

#[laravel::test]
async fn adding_more_than_available_stock_fails_validation(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let category = Category::factory().create().await?;
    let shoe = create!(Shoe::factory() {
        category: &category,
        stock: 2,
        sizes: "41, 42",
        is_published: true,
    })
    .await?;

    app.post("/cart")
        .form([
            ("shoe_id", shoe.id.to_string()),
            ("size", "42".to_owned()),
            ("quantity", "5".to_owned()),
        ])
        .await
        .assert_redirect()
        .assert_invalid(&["quantity"]);

    Ok(())
}
