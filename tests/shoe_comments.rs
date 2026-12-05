use app::models::{Category, Shoe, ShoeComment, User};
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn authenticated_user_can_comment_with_photo_and_view_it(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let user = User::factory().create().await?;
    let category = Category::factory().create().await?;
    let shoe = create!(Shoe::factory() {
        category: &category,
        slug: "comment-runner",
        is_published: true,
    })
    .await?;

    app.post(format!("/shoes/{}/comments", shoe.slug))
        .acting_as(&user)
        .attach("photo", Attachment::fake_image("review.png", 320, 240))
        .form([
            ("rating", "5"),
            ("body", "Sepatunya sangat nyaman dan ringan dipakai lari."),
        ])
        .await
        .assert_redirect();

    let comment = ShoeComment::query()
        .filter(ShoeComment::shoe_id.eq(shoe.id))
        .first()
        .await?
        .expect("comment should be created");

    assert_eq!(comment.user_id, Some(user.id));
    assert_eq!(comment.author_name, user.name);
    assert_eq!(comment.rating, Some(5));
    assert!(comment.has_photo);

    app.get(format!("/comments/{}/photo", comment.id))
        .await
        .assert_ok()
        .assert_header("content-type", "image/png");

    app.get(format!("/shoes/{}", shoe.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Show")
        .has_count("comments", 1)
        .equals("comments.0.id", comment.id)
        .equals("comments.0.has_photo", true)
        .missing("comments.0.photo_data");

    Ok(())
}

#[laravel::test]
async fn guest_can_comment_with_name_and_invalid_photo_is_rejected(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let category = Category::factory().create().await?;
    let shoe = create!(Shoe::factory() {
        category: &category,
        slug: "guest-comment-shoe",
        is_published: true,
    })
    .await?;

    app.post(format!("/shoes/{}/comments", shoe.slug))
        .form([("body", "Komentar tanpa nama")])
        .await
        .assert_redirect()
        .assert_invalid(&["author_name"]);

    app.post(format!("/shoes/{}/comments", shoe.slug))
        .attach("photo", Attachment::fake("not-an-image.txt", 16))
        .form([("author_name", "Budi"), ("body", "Mencoba kirim file bukan gambar.")])
        .await
        .assert_redirect()
        .assert_invalid(&["photo"]);

    app.post(format!("/shoes/{}/comments", shoe.slug))
        .form([
            ("author_name", "Budi"),
            ("rating", "4"),
            ("body", "Ukuran pas di kaki saya."),
        ])
        .await
        .assert_redirect();

    app.assert_database_has(
        "shoe_comments",
        json!({
            "shoe_id": shoe.id,
            "author_name": "Budi",
            "rating": 4,
            "has_photo": false,
        }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn only_author_or_admin_can_delete_comment(app: Application) -> laravel::Result<()> {
    app.command("migrate --force").await.assert_successful();
    let author = User::factory().create().await?;
    let other_user = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;
    let category = Category::factory().create().await?;
    let shoe = create!(Shoe::factory() {
        category: &category,
        slug: "delete-comment-shoe",
        is_published: true,
    })
    .await?;

    let author_comment = create!(ShoeComment::factory() {
        shoe: &shoe,
        user_id: Some(author.id),
        author_name: &author.name,
        body: "Komentar milik author.",
    })
    .await?;

    let second_comment = create!(ShoeComment::factory() {
        shoe: &shoe,
        user_id: Some(author.id),
        author_name: &author.name,
        body: "Komentar kedua untuk dihapus admin.",
    })
    .await?;

    app.delete(format!("/comments/{}", author_comment.id))
        .await
        .assert_redirect_to("/login");

    app.delete(format!("/comments/{}", author_comment.id))
        .acting_as(&other_user)
        .await
        .assert_forbidden();

    app.delete(format!("/comments/{}", author_comment.id))
        .acting_as(&author)
        .await
        .assert_redirect();

    app.assert_model_missing(&author_comment).await;

    app.delete(format!("/comments/{}", second_comment.id))
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_model_missing(&second_comment).await;

    Ok(())
}
