use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.id();
            table.string("order_number").unique();
            table.foreign_id("user_id").nullable().constrained().null_on_delete();
            table.string("customer_name");
            table.string("customer_email");
            table.string("customer_phone");
            table.text("shipping_address");
            table.text("notes").nullable();
            table.string("status").default("pending");
            table.decimal("total_amount", 12, 2);
            table.timestamps();

            table.index(["status", "created_at"]);
        })
        .await
}
