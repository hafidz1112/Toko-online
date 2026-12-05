use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("orders", |table| {
            table.string("payment_method").default("qris");
            table.boolean("has_payment_proof").default(false);
            table.string("payment_proof_mime").nullable();
            table.binary("payment_proof_data").nullable();
            table.timestamp("paid_at").nullable();
        })
        .await
}
