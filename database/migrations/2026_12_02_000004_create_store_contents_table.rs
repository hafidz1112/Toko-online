use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("store_contents", |table| {
            table.id();
            table.string("section_key").unique();
            table.string("badge").nullable();
            table.string("title");
            table.text("subtitle").nullable();
            table.string("cta_label").nullable();
            table.string("cta_href").nullable();
            table.string("image_url").nullable();
            table.boolean("is_active").default(true);
            table.integer("sort_order").default(0);
            table.timestamps();
        })
        .await
}
