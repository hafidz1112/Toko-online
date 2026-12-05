use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("shoe_comments", |table| {
            table.id();
            table.foreign_id("shoe_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").nullable().constrained().null_on_delete();
            table.string("author_name");
            table.integer("rating").nullable();
            table.text("body");
            table.boolean("has_photo").default(false);
            table.string("photo_mime").nullable();
            table.binary("photo_data").nullable();
            table.timestamps();

            table.index(["shoe_id", "created_at"]);
        })
        .await
}
