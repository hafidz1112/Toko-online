use laravel::auth::{Auth, Authenticated};
use laravel::http::UploadedFile;
use laravel::inertia;
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Shoe, ShoeComment, ShoeCommentPolicy, User};

#[laravel::input]
#[validate(anyone)]
pub struct StoreShoeComment {
    #[validate(max_length(80))]
    pub author_name: Option<String>,
    #[validate(min_value(1), max_value(5))]
    pub rating: Option<i32>,
    #[validate(required, min_length(2), max_length(2000))]
    pub body: String,
    #[validate(image, max_kilobytes(2048))]
    pub photo: Option<UploadedFile>,
}

pub async fn store(auth: Auth<User>, shoe: Shoe, Valid(form): Valid<StoreShoeComment>) -> laravel::Result<Redirect> {
    let user = auth.user().await?;
    let is_admin = user.as_ref().is_some_and(|u| u.is_admin);
    laravel::abort_if(!shoe.is_published && !is_admin, 404)?;

    let (user_id, author_name) = match user {
        Some(u) => {
            let chosen_name = form
                .author_name
                .as_deref()
                .map(str::trim)
                .filter(|name| !name.is_empty())
                .map(ToOwned::to_owned)
                .unwrap_or(u.name);
            (Some(u.id), chosen_name)
        }
        None => {
            let Some(name) = form
                .author_name
                .as_deref()
                .map(str::trim)
                .filter(|name| !name.is_empty())
                .map(ToOwned::to_owned)
            else {
                invalid!(author_name => "Nama wajib diisi jika belum masuk akun.");
            };
            (None, name)
        }
    };

    let (has_photo, photo_mime, photo_data) = match form.photo {
        Some(file) => {
            let mime = file.content_type().unwrap_or("image/jpeg").to_owned();
            let bytes = file.bytes().await?;
            (true, Some(mime), Some(bytes))
        }
        None => (false, None, None),
    };

    create!(ShoeComment {
        shoe_id: shoe.id,
        user_id,
        author_name,
        rating: form.rating,
        body: &form.body,
        has_photo,
        photo_mime,
        photo_data,
    })
    .await?;

    inertia::flash("toast", "Komentar Anda berhasil dikirim.")?;

    Ok(Redirect::back())
}

pub async fn photo(comment: ShoeComment) -> laravel::Result<Response> {
    let (Some(bytes), Some(mime)) = (comment.photo_data, comment.photo_mime) else {
        laravel::abort!(404, "Foto komentar tidak ditemukan.");
    };

    Ok(bytes.with_headers([
        ("content-type", mime.as_str()),
        ("cache-control", "public, max-age=31536000, immutable"),
    ]))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, comment: ShoeComment) -> laravel::Result<Redirect> {
    laravel::abort_if(!ShoeCommentPolicy::delete(&user, &comment), 403)?;

    comment.delete().await?;
    inertia::flash("toast", "Komentar berhasil dihapus.")?;

    Ok(Redirect::back())
}
