use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{Order, Shoe};

#[model]
pub struct OrderItem {
    pub id: i64,
    pub order_id: i64,
    pub shoe_id: Option<i64>,
    pub shoe_name: String,
    pub shoe_brand: String,
    pub size: String,
    pub quantity: i32,
    pub unit_price: Decimal,
    pub subtotal: Decimal,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub order: BelongsTo<Order>,
    #[belongs_to]
    pub shoe: BelongsTo<Option<Shoe>>,
}

#[factory(OrderItem)]
pub struct OrderItemFactory;

impl OrderItemFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<OrderItem> {
        create!(OrderItem {
            order: Order::factory(),
            shoe_name: fake.words(3),
            shoe_brand: "Stride Lab",
            size: "42",
            quantity: 1,
            unit_price: fake.decimal(500_000..=2_000_000, 2),
            subtotal: fake.decimal(500_000..=2_000_000, 2),
        })
    }
}
