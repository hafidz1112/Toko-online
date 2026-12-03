use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use serde::Serialize;

use crate::models::{Category, Order, OrderStatus, Shoe, StoreContent};

#[derive(Serialize)]
pub struct DashboardStats {
    pub total_revenue: Decimal,
    pub total_orders: u64,
    pub pending_orders: u64,
    pub total_shoes: u64,
    pub published_shoes: u64,
    pub low_stock_shoes: u64,
    pub total_categories: u64,
    pub active_contents: u64,
}

pub async fn show() -> laravel::Result<Page> {
    let total_orders = Order::query().count().await?;
    let pending_orders = Order::query()
        .filter(Order::status.eq(OrderStatus::Pending))
        .count()
        .await?;

    let revenue_orders = Order::query()
        .filter(Order::status.ne(OrderStatus::Cancelled))
        .get()
        .await?;

    let total_revenue = revenue_orders
        .iter()
        .fold(Decimal::from(0), |acc, order| (&acc + &order.total_amount).round(2));

    let total_shoes = Shoe::query().count().await?;
    let published_shoes = Shoe::query().filter(Shoe::is_published.eq(true)).count().await?;
    let low_stock_count = Shoe::query().filter(Shoe::stock.le(5)).count().await?;
    let total_categories = Category::query().count().await?;
    let active_contents = StoreContent::query()
        .filter(StoreContent::is_active.eq(true))
        .count()
        .await?;

    let recent_orders = Order::query()
        .with(Order::items)
        .order_by(Order::id.desc())
        .limit(5)
        .get()
        .await?;

    let low_stock_shoes = Shoe::query()
        .with(Shoe::category)
        .filter(Shoe::stock.le(5))
        .order_by(Shoe::stock.asc())
        .limit(5)
        .get()
        .await?;

    let stats = DashboardStats {
        total_revenue,
        total_orders,
        pending_orders,
        total_shoes,
        published_shoes,
        low_stock_shoes: low_stock_count,
        total_categories,
        active_contents,
    };

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            stats,
            recentOrders => recent_orders,
            lowStockShoes => low_stock_shoes,
        },
    ))
}
