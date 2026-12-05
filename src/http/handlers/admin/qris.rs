use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{PaymentSetting, PaymentSettingPolicy};

#[laravel::input]
#[validate(authorize(PaymentSettingPolicy::manage))]
pub struct UpsertQrisSetting {
    #[validate(required, max_length(120))]
    pub merchant_name: String,
    #[validate(max_length(160))]
    pub account_label: Option<String>,
    #[validate(max_length(1000))]
    pub instructions: Option<String>,
    #[validate(image, max_kilobytes(2048))]
    pub qr_image: Option<UploadedFile>,
    #[serde(default)]
    pub is_active: bool,
}

pub async fn index() -> laravel::Result<Page> {
    let qris = PaymentSetting::first_where(PaymentSetting::provider.eq("qris")).await?;

    Ok(inertia::render("Admin/Qris/Index", props! { qris }))
}

pub async fn update(Valid(form): Valid<UpsertQrisSetting>) -> laravel::Result<Redirect> {
    let existing = PaymentSetting::first_where(PaymentSetting::provider.eq("qris")).await?;

    let uploaded = match form.qr_image {
        Some(file) => {
            let mime = file.content_type().unwrap_or("image/png").to_owned();
            let bytes = file.bytes().await?;
            Some((mime, bytes))
        }
        None => None,
    };

    if let Some(mut setting) = existing {
        if let Some((mime, bytes)) = uploaded {
            update!(setting {
                merchant_name: &form.merchant_name,
                account_label: form.account_label.as_deref(),
                instructions: form.instructions.as_deref(),
                is_active: form.is_active,
                has_qr_image: true,
                qr_mime: Some(mime),
                qr_data: Some(bytes),
            })
            .await?;
        } else {
            update!(setting {
                merchant_name: &form.merchant_name,
                account_label: form.account_label.as_deref(),
                instructions: form.instructions.as_deref(),
                is_active: form.is_active,
            })
            .await?;
        }
    } else {
        let Some((mime, bytes)) = uploaded else {
            invalid!(qr_image => "Silakan unggah gambar QR Code QRIS terlebih dahulu.");
        };

        create!(PaymentSetting {
            provider: "qris",
            merchant_name: &form.merchant_name,
            account_label: form.account_label.as_deref(),
            instructions: form.instructions.as_deref(),
            is_active: form.is_active,
            has_qr_image: true,
            qr_mime: Some(mime),
            qr_data: Some(bytes),
        })
        .await?;
    }

    inertia::flash("toast", "Pengaturan QRIS berhasil disimpan.")?;

    Ok(Redirect::back())
}
