use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("order_items", |table| {
            table.id();
            table.foreign_id("order_id").constrained().cascade_on_delete();
            table.foreign_id("shoe_id").nullable().constrained().null_on_delete();
            table.string("shoe_name");
            table.string("shoe_brand");
            table.string("size");
            table.integer("quantity");
            table.decimal("unit_price", 12, 2);
            table.decimal("subtotal", 12, 2);
            table.timestamps();
        })
        .await
}
