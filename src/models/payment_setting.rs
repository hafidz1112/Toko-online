use laravel::auth::policy;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct PaymentSetting {
    pub id: i64,
    pub provider: String,
    pub merchant_name: String,
    pub account_label: Option<String>,
    pub instructions: Option<String>,
    #[default]
    pub is_active: bool,
    #[default]
    pub has_qr_image: bool,
    #[serde(skip)]
    pub qr_mime: Option<String>,
    #[serde(skip)]
    pub qr_data: Option<Vec<u8>>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

pub struct PaymentSettingPolicy;

#[policy]
impl PaymentSettingPolicy {
    pub fn manage(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(PaymentSetting)]
pub struct PaymentSettingFactory;

impl PaymentSettingFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<PaymentSetting> {
        create!(PaymentSetting {
            provider: "qris",
            merchant_name: fake.company(),
            account_label: "QRIS Resmi Toko",
            instructions: "Scan QRIS, bayar sesuai total pesanan, lalu unggah bukti transfer.",
            is_active: true,
            has_qr_image: false,
        })
    }
}
