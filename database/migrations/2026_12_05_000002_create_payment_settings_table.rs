use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("payment_settings", |table| {
            table.id();
            table.string("provider").unique();
            table.string("merchant_name");
            table.string("account_label").nullable();
            table.text("instructions").nullable();
            table.boolean("is_active").default(true);
            table.boolean("has_qr_image").default(false);
            table.string("qr_mime").nullable();
            table.binary("qr_data").nullable();
            table.timestamps();
        })
        .await
}
