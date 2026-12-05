use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Shoe, User};

#[model]
pub struct ShoeComment {
    pub id: i64,
    pub shoe_id: i64,
    pub user_id: Option<i64>,
    pub author_name: String,
    pub rating: Option<i32>,
    pub body: String,
    #[default]
    pub has_photo: bool,
    #[serde(skip)]
    pub photo_mime: Option<String>,
    #[serde(skip)]
    pub photo_data: Option<Vec<u8>>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub shoe: BelongsTo<Shoe>,
    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
}

pub struct ShoeCommentPolicy;

#[policy]
impl ShoeCommentPolicy {
    pub fn delete(user: &User, comment: &ShoeComment) -> bool {
        user.is_admin || comment.user_id == Some(user.id)
    }
}

#[factory(ShoeComment)]
pub struct ShoeCommentFactory;

impl ShoeCommentFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<ShoeComment> {
        create!(ShoeComment {
            shoe: Shoe::factory(),
            author_name: fake.name(),
            rating: Some(5),
            body: fake.sentence(),
            has_photo: false,
        })
    }
}
