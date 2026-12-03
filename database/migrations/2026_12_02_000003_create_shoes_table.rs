use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("shoes", |table| {
            table.id();
            table.foreign_id("category_id").constrained().restrict_on_delete();
            table.string("name");
            table.string("slug").unique();
            table.string("brand");
            table.string("sku").unique();
            table.decimal("price", 12, 2);
            table.decimal("compare_at_price", 12, 2).nullable();
            table.integer("stock").default(0);
            table.string("sizes");
            table.string("color");
            table.string("image_url").nullable();
            table.text("description");
            table.boolean("is_featured").default(false);
            table.boolean("is_published").default(true);
            table.timestamps();

            table.index(["is_published", "is_featured"]);
            table.index(["category_id", "is_published"]);
        })
        .await
}
