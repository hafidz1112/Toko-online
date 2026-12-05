use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{OrderItem, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum OrderStatus {
    Pending,
    Paid,
    Shipped,
    Completed,
    Cancelled,
}

#[model]
pub struct Order {
    pub id: i64,
    pub order_number: String,
    pub user_id: Option<i64>,
    pub customer_name: String,
    pub customer_email: String,
    pub customer_phone: String,
    pub shipping_address: String,
    pub notes: Option<String>,
    pub status: OrderStatus,
    pub total_amount: Decimal,
    #[default]
    pub payment_method: String,
    #[default]
    pub has_payment_proof: bool,
    #[serde(skip)]
    pub payment_proof_mime: Option<String>,
    #[serde(skip)]
    pub payment_proof_data: Option<Vec<u8>>,
    pub paid_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
    #[has_many]
    pub items: HasMany<OrderItem>,
}

pub struct OrderPolicy;

#[policy]
impl OrderPolicy {
    pub fn manage(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(Order)]
pub struct OrderFactory;

impl OrderFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Order> {
        create!(Order {
            order_number: format!("ORD-{}", fake.unique().alphanumeric(8).to_uppercase()),
            customer_name: fake.name(),
            customer_email: fake.email(),
            customer_phone: fake.phone_number(),
            shipping_address: format!("{}, {}", fake.street_address(), fake.city()),
            status: OrderStatus::Pending,
            total_amount: fake.decimal(500_000..=3_000_000, 2),
        })
    }
}
