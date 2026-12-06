use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("projects", |table| {
            table.id();
            table.string("external_id").nullable().unique();
            table.string("slug_en").unique();
            table.string("slug_id").unique();
            table.string("title_en");
            table.string("title_id");
            table.string("category_en");
            table.string("category_id");
            table.text("summary_en");
            table.text("summary_id");
            table.long_text("description_en");
            table.long_text("description_id");
            table.string("cover");
            table.long_text("gallery_json").nullable();
            table.long_text("tech_tags_json");
            table.string("demo_url").nullable();
            table.string("repo_url").nullable();
            table.string("status").default("published");
            table.boolean("featured").default(false);
            table.integer("sort_order").default(0);
            table.string("year").nullable();
            table.string("client").nullable();
            table.string("metrics_en").nullable();
            table.string("metrics_id").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("articles", |table| {
            table.id();
            table.string("external_id").nullable().unique();
            table.string("slug_en").unique();
            table.string("slug_id").unique();
            table.string("title_en");
            table.string("title_id");
            table.text("excerpt_en");
            table.text("excerpt_id");
            table.long_text("body_en");
            table.long_text("body_id");
            table.string("cover");
            table.string("category_en");
            table.string("category_id");
            table.long_text("tags_json");
            table.integer("reading_time_min").default(5);
            table.string("status").default("published");
            table.string("published_at");
            table.string("author").default("Fills");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("certificates", |table| {
            table.id();
            table.string("external_id").nullable().unique();
            table.string("title_en");
            table.string("title_id");
            table.string("issuer");
            table.string("issued_at");
            table.string("expires_at").nullable();
            table.string("credential_id").nullable();
            table.string("credential_url").nullable();
            table.string("image");
            table.text("description_en").nullable();
            table.text("description_id").nullable();
            table.boolean("featured").default(false);
            table.integer("sort_order").default(0);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("testimonials", |table| {
            table.id();
            table.string("external_id").nullable().unique();
            table.string("name");
            table.string("role_en");
            table.string("role_id");
            table.string("company").nullable();
            table.long_text("quote_en");
            table.long_text("quote_id");
            table.string("avatar").nullable();
            table.integer("rating").default(5);
            table.boolean("verified").default(true);
            table.boolean("consent_given").default(true);
            table.string("status").default("published");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("team_members", |table| {
            table.id();
            table.string("member_key").unique();
            table.string("name");
            table.string("role_en");
            table.string("role_id");
            table.text("bio_en");
            table.text("bio_id");
            table.string("portrait");
            table.long_text("socials_json");
            table.long_text("specialties_json").nullable();
            table.integer("sort_order").default(0);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("skill_groups", |table| {
            table.id();
            table.string("external_id").nullable().unique();
            table.string("title_en");
            table.string("title_id");
            table.text("description_en");
            table.text("description_id");
            table.string("icon").default("Code2");
            table.long_text("skills_json");
            table.boolean("show_in_hero").default(false);
            table.boolean("show_in_about").default(true);
            table.integer("sort_order").default(0);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("contact_messages", |table| {
            table.id();
            table.string("external_id").unique();
            table.string("name");
            table.string("email");
            table.string("subject").nullable();
            table.long_text("message");
            table.string("locale").default("en");
            table.string("status").default("new");
            table.text("internal_note").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("portfolio_snapshots", |table| {
            table.id();
            table.string("snapshot_key").unique();
            table.long_text("payload_json");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("activity_logs", |table| {
            table.id();
            table.string("actor");
            table.string("action");
            table.string("entity");
            table.string("entity_id").nullable();
            table.text("summary");
            table.timestamps();
        })
        .await
}
