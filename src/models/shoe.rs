use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{Category, User};

#[model]
pub struct Shoe {
    pub id: i64,
    pub category_id: i64,
    pub name: String,
    pub slug: String,
    pub brand: String,
    pub sku: String,
    pub price: Decimal,
    pub compare_at_price: Option<Decimal>,
    #[default]
    pub stock: i32,
    pub sizes: String,
    pub color: String,
    pub image_url: Option<String>,
    pub description: String,
    #[default]
    pub is_featured: bool,
    #[default]
    pub is_published: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub category: BelongsTo<Category>,
}

impl Shoe {
    pub fn size_list(&self) -> Vec<String> {
        self.sizes
            .split(',')
            .map(str::trim)
            .filter(|value| !value.is_empty())
            .map(ToOwned::to_owned)
            .collect()
    }
}

pub struct ShoePolicy;

#[policy]
impl ShoePolicy {
    pub fn manage(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(Shoe)]
pub struct ShoeFactory;

impl ShoeFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Shoe> {
        create!(Shoe {
            category: Category::factory(),
            name: fake.words(3),
            slug: fake.unique().slug(),
            brand: *fake.pick(&["Stride Lab", "AeroRun", "Veloce", "UrbanCraft"]),
            sku: format!("SH-{}", fake.unique().alphanumeric(8).to_uppercase()),
            price: fake.decimal(500_000..=2_500_000, 2),
            stock: fake.number(5..=40),
            sizes: "39,40,41,42,43,44",
            color: *fake.pick(&["Obsidian Black", "Cloud White", "Terracotta", "Cobalt Blue"]),
            description: fake.paragraph(),
            is_featured: false,
            is_published: true,
        })
    }

    pub fn featured(self) -> Self {
        self.state(|shoe, _| shoe.is_featured(true))
    }

    pub fn unpublished(self) -> Self {
        self.state(|shoe, _| shoe.is_published(false))
    }
}
