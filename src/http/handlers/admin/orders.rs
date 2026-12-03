use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Order, OrderPolicy, OrderStatus, Shoe};

#[laravel::query]
#[derive(Serialize)]
pub struct AdminOrderFilters {
    #[validate(max_length(100))]
    pub search: Option<String>,
    #[validate(one_of("all", "pending", "paid", "shipped", "completed", "cancelled"))]
    pub status: Option<String>,
}

#[laravel::input]
#[validate(authorize(OrderPolicy::manage))]
pub struct UpdateOrderStatus {
    pub status: OrderStatus,
}

pub async fn index(Query(filters): Query<AdminOrderFilters>) -> laravel::Result<Page> {
    let status_filter = match filters.status.as_deref() {
        Some("pending") => Some(OrderStatus::Pending),
        Some("paid") => Some(OrderStatus::Paid),
        Some("shipped") => Some(OrderStatus::Shipped),
        Some("completed") => Some(OrderStatus::Completed),
        Some("cancelled") => Some(OrderStatus::Cancelled),
        _ => None,
    };

    let orders = Order::query()
        .with(Order::items)
        .filter(status_filter.map(|status| Order::status.eq(status)))
        .filter(filters.search.as_ref().map(|term| {
            Order::order_number.contains(term)
                | Order::customer_name.contains(term)
                | Order::customer_email.contains(term)
        }))
        .order_by(Order::id.desc())
        .paginate(10)
        .await?
        .appends(&filters);

    Ok(inertia::render(
        "Admin/Orders/Index",
        props! {
            orders,
            filters,
        },
    ))
}

pub async fn show(mut order: Order) -> laravel::Result<Page> {
    order.load(Order::items).await?;

    Ok(inertia::render("Admin/Orders/Show", props! { order }))
}

pub async fn update(mut order: Order, Valid(form): Valid<UpdateOrderStatus>) -> laravel::Result<Redirect> {
    let previous = order.status;
    let next = form.status;

    if previous != next {
        db::transaction(async |_| {
            // Restore stock once when an order is cancelled from an active state.
            if previous != OrderStatus::Cancelled && next == OrderStatus::Cancelled {
                order.load(Order::items).await?;
                for item in order.items.iter() {
                    if let Some(shoe_id) = item.shoe_id
                        && let Some(mut shoe) = Shoe::find(shoe_id).await?
                    {
                        update!(shoe {
                            stock += item.quantity,
                        })
                        .await?;
                    }
                }
            }

            update!(order { status: next }).await?;

            Ok::<_, laravel::Error>(())
        })
        .await?;
    }

    inertia::flash("toast", format!("Status pesanan {} diperbarui.", order.order_number))?;

    Ok(Redirect::back())
}
