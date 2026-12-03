use laravel::auth::policy;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct StoreContent {
    pub id: i64,
    pub section_key: String,
    pub badge: Option<String>,
    pub title: String,
    pub subtitle: Option<String>,
    pub cta_label: Option<String>,
    pub cta_href: Option<String>,
    pub image_url: Option<String>,
    #[default]
    pub is_active: bool,
    #[default]
    pub sort_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

pub struct StoreContentPolicy;

#[policy]
impl StoreContentPolicy {
    pub fn manage(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(StoreContent)]
pub struct StoreContentFactory;

impl StoreContentFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<StoreContent> {
        create!(StoreContent {
            section_key: fake.unique().slug(),
            badge: "Koleksi Terbaru",
            title: fake.sentence(),
            subtitle: fake.paragraph(),
            cta_label: "Jelajahi Koleksi",
            cta_href: "/#katalog",
            is_active: true,
            sort_order: fake.number(0..=20),
        })
    }
}
