use laravel::auth::{Auth, Authenticated};
use laravel::db;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::str;
use laravel::validation::invalid;

use crate::http::handlers::cart::{CART_SESSION_KEY, build_cart_view, read_cart};
use crate::models::{Order, OrderItem, OrderStatus, PaymentSetting, Shoe, User};

#[laravel::input]
#[validate(anyone)]
pub struct CheckoutOrder {
    #[validate(required, max_length(150))]
    pub customer_name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(150))]
    pub customer_email: String,
    #[validate(required, min_length(8), max_length(30))]
    pub customer_phone: String,
    #[validate(required, min_length(10), max_length(1000))]
    pub shipping_address: String,
    #[validate(max_length(500))]
    pub notes: Option<String>,
    #[validate(required, image, max_kilobytes(2048))]
    pub payment_proof: UploadedFile,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let orders = Order::query()
        .with(Order::items)
        .filter(Order::user_id.eq(user.id))
        .order_by(Order::id.desc())
        .get()
        .await?;

    Ok(inertia::render("Store/MyOrders", props! { orders }))
}

pub async fn create(session: Session) -> laravel::Result<Response> {
    let (items, total) = build_cart_view(&session).await?;
    if items.is_empty() {
        return Ok(Redirect::to("/cart").into_response());
    }

    let qris = PaymentSetting::first_where(PaymentSetting::provider.eq("qris")).await?;

    Ok(inertia::render(
        "Store/Checkout",
        props! {
            items,
            total,
            qris,
        },
    )
    .into_response())
}

pub async fn store(auth: Auth<User>, session: Session, Valid(form): Valid<CheckoutOrder>) -> laravel::Result<Redirect> {
    let entries = read_cart(&session);
    if entries.is_empty() {
        invalid!(customer_name => "Keranjang belanja kamu masih kosong.");
    }

    let qris = PaymentSetting::first_where(PaymentSetting::provider.eq("qris")).await?;
    if !qris
        .as_ref()
        .is_some_and(|setting| setting.is_active && setting.has_qr_image)
    {
        invalid!(payment_proof => "Pembayaran QRIS belum tersedia. Hubungi admin terlebih dahulu.");
    }

    let proof_mime = form.payment_proof.content_type().unwrap_or("image/jpeg").to_owned();
    let proof_bytes = form.payment_proof.bytes().await?;
    let user = auth.user().await?;

    let order = db::transaction(async |_| {
        let mut prepared = Vec::new();
        let mut total = Decimal::from(0);

        for entry in &entries {
            let Some(mut shoe) = Shoe::query()
                .filter(Shoe::id.eq(entry.shoe_id) & Shoe::is_published.eq(true))
                .first()
                .await?
            else {
                invalid!(customer_name => "Salah satu sepatu sudah tidak tersedia.");
            };

            if shoe.stock < entry.quantity {
                invalid!(customer_name => format!("Stok untuk {} tidak mencukupi (tersisa {}).", shoe.name, shoe.stock));
            }

            let subtotal = (&shoe.price * &Decimal::from(entry.quantity)).round(2);
            total = (&total + &subtotal).round(2);

            update!(shoe {
                stock -= entry.quantity,
            })
            .await?;

            prepared.push((shoe, entry.size.clone(), entry.quantity, subtotal));
        }

        let order_number = format!("STR-{}", str::random(8).to_uppercase());
        let order = create!(Order {
            order_number,
            user_id: user.as_ref().map(|u| u.id),
            customer_name: &form.customer_name,
            customer_email: &form.customer_email,
            customer_phone: &form.customer_phone,
            shipping_address: &form.shipping_address,
            notes: form.notes.as_deref(),
            status: OrderStatus::Pending,
            total_amount: total,
            payment_method: "qris",
            has_payment_proof: true,
            payment_proof_mime: Some(proof_mime.clone()),
            payment_proof_data: Some(proof_bytes.clone()),
            paid_at: laravel::now(),
        })
        .await?;

        for (shoe, size, quantity, subtotal) in prepared {
            create!(OrderItem {
                order: &order,
                shoe_id: Some(shoe.id),
                shoe_name: &shoe.name,
                shoe_brand: &shoe.brand,
                size,
                quantity,
                unit_price: shoe.price,
                subtotal,
            })
            .await?;
        }

        Ok::<_, laravel::Error>(order)
    })
    .await?;

    session.forget(CART_SESSION_KEY);
    inertia::flash(
        "toast",
        format!("Pembayaran diterima & pesanan {} berhasil dibuat!", order.order_number),
    )?;

    Ok(redirect!(show, &order))
}

pub async fn show(Authenticated(user): Authenticated<User>, order: Order) -> laravel::Result<Page> {
    laravel::abort_if(order.user_id != Some(user.id) && !user.is_admin, 403)?;

    let mut order = order;
    order.load(Order::items).await?;

    Ok(inertia::render("Store/OrderSuccess", props! { order }))
}

pub async fn qris_image() -> laravel::Result<Response> {
    let qris = PaymentSetting::first_where(PaymentSetting::provider.eq("qris")).await?;
    let Some(setting) = qris else {
        laravel::abort!(404, "QR Code QRIS belum tersedia.");
    };

    let (Some(bytes), Some(mime)) = (setting.qr_data, setting.qr_mime) else {
        laravel::abort!(404, "QR Code QRIS belum diunggah.");
    };

    Ok(bytes.with_headers([("content-type", mime.as_str()), ("cache-control", "no-store")]))
}

pub async fn payment_proof(Authenticated(user): Authenticated<User>, order: Order) -> laravel::Result<Response> {
    laravel::abort_if(order.user_id != Some(user.id) && !user.is_admin, 403)?;

    let (Some(bytes), Some(mime)) = (order.payment_proof_data, order.payment_proof_mime) else {
        laravel::abort!(404, "Bukti pembayaran tidak ditemukan.");
    };

    Ok(bytes.with_headers([
        ("content-type", mime.as_str()),
        ("cache-control", "private, max-age=3600"),
    ]))
}
