use laravel::testing::prelude::*;

#[laravel::test]
async fn the_welcome_page_renders(app: Application) {
    app.command("migrate --force").await.assert_successful();
    app.get("/").await.assert_ok();
}
