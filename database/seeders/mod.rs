use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::models::{Category, Shoe, StoreContent, User};

fn decimal(value: &str) -> Decimal {
    value.parse().expect("valid seeded decimal")
}

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    User::first_or_create(
        User::email.eq("admin@stridestore.id"),
        create!(User {
            name: "Admin Stride",
            password: "password",
            email_verified_at: laravel::now(),
            is_admin: true,
            ..
        }),
    )
    .await?;

    User::first_or_create(
        User::email.eq("test@example.com"),
        create!(User {
            name: "Pelanggan Demo",
            password: "password",
            email_verified_at: laravel::now(),
            is_admin: false,
            ..
        }),
    )
    .await?;

    let running = Category::first_or_create(
        Category::slug.eq("running"),
        create!(Category {
            name: "Running",
            description: "Sepatu lari ringan dengan bantalan responsif untuk jarak pendek hingga maraton.",
            sort_order: 1,
            ..
        }),
    )
    .await?;

    let lifestyle = Category::first_or_create(
        Category::slug.eq("lifestyle"),
        create!(Category {
            name: "Lifestyle",
            description: "Siluet klasik dan modern untuk gaya kasual harian yang nyaman sepanjang hari.",
            sort_order: 2,
            ..
        }),
    )
    .await?;

    let basketball = Category::first_or_create(
        Category::slug.eq("basketball"),
        create!(Category {
            name: "Basketball",
            description: "Traksi kuat dan topangan pergelangan kaki optimal untuk permainan intens di lapangan.",
            sort_order: 3,
            ..
        }),
    )
    .await?;

    let trail = Category::first_or_create(
        Category::slug.eq("trail-outdoor"),
        create!(Category {
            name: "Trail & Outdoor",
            description: "Sol luar berdaya cengkeram tinggi dan upper tahan cuaca untuk medan menantang.",
            sort_order: 4,
            ..
        }),
    )
    .await?;

    let shoes = [
        (
            "aerostride-carbon-pro",
            &running,
            "AeroStride Carbon Pro",
            "AeroRun",
            "AR-CP-001",
            decimal("2299000.00"),
            Some(decimal("2599000.00")),
            18,
            "39, 40, 41, 42, 43, 44",
            "Solar Crimson / Chalk",
            "/images/shoes/hero-runner.svg",
            "Sepatu lari performa tinggi dengan pelat karbon penuh dan midsole nitrogen-infused yang memberikan pengembalian energi maksimal di setiap tolakan.",
            true,
        ),
        (
            "veloce-tempo-knit",
            &running,
            "Veloce Tempo Knit",
            "Veloce",
            "VL-TK-002",
            decimal("1499000.00"),
            None,
            24,
            "38, 39, 40, 41, 42, 43",
            "Cobalt Blue / Pure White",
            "/images/shoes/cobalt-runner.svg",
            "Dirancang untuk latihan tempo harian dengan rajutan engineered mesh yang sejuk dan bantalan tumit empuk.",
            true,
        ),
        (
            "urbancraft-court-88",
            &lifestyle,
            "UrbanCraft Court 88",
            "UrbanCraft",
            "UC-C88-003",
            decimal("1199000.00"),
            Some(decimal("1399000.00")),
            32,
            "37, 38, 39, 40, 41, 42, 43, 44",
            "Ivory Leather / Gum",
            "/images/shoes/court-classic.svg",
            "Sneaker kulit full-grain minimalis yang terinspirasi siluet lapangan klasik tahun 80-an dengan insole memory foam.",
            true,
        ),
        (
            "stridelab-metro-suede",
            &lifestyle,
            "StrideLab Metro Suede",
            "Stride Lab",
            "SL-MS-004",
            decimal("1349000.00"),
            None,
            15,
            "39, 40, 41, 42, 43",
            "Sandstone / Espresso",
            "/images/shoes/metro-suede.svg",
            "Kombinasi panel suede premium dan nilon retro untuk tampilan urban kasual yang ringan dan fleksibel.",
            false,
        ),
        (
            "apex-hoops-ignite",
            &basketball,
            "Apex Hoops Ignite",
            "AeroRun",
            "AR-HI-005",
            decimal("1950000.00"),
            Some(decimal("2150000.00")),
            14,
            "40, 41, 42, 43, 44, 45",
            "Obsidian / Electric Amber",
            "/images/shoes/hoops-ignite.svg",
            "Pola traksi multidirectional herringbone dan heel counter kokoh untuk akselerasi cepat serta pendaratan stabil.",
            true,
        ),
        (
            "veloce-sky-dunk-low",
            &basketball,
            "Veloce Sky Dunk Low",
            "Veloce",
            "VL-SD-006",
            decimal("1725000.00"),
            None,
            20,
            "39, 40, 41, 42, 43, 44",
            "Slate Grey / Crimson",
            "/images/shoes/court-classic.svg",
            "Low-top basket yang lincah dengan dual-density cushioning untuk guard yang mengutamakan kecepatan.",
            false,
        ),
        (
            "terragrip-summit-gtx",
            &trail,
            "TerraGrip Summit X",
            "Stride Lab",
            "SL-TG-007",
            decimal("2099000.00"),
            Some(decimal("2350000.00")),
            12,
            "40, 41, 42, 43, 44",
            "Forest Olive / Terracotta",
            "/images/shoes/trail-summit.svg",
            "Lug outsole 5mm agresif dengan pelindung toe-cap dan lapisan water-repellent untuk jalur berbatu maupun basah.",
            false,
        ),
        (
            "urbancraft-drift-mule",
            &trail,
            "UrbanCraft Ridge Trekker",
            "UrbanCraft",
            "UC-RT-008",
            decimal("1649000.00"),
            None,
            19,
            "39, 40, 41, 42, 43",
            "Charcoal / Ochre",
            "/images/shoes/trail-summit.svg",
            "Sepatu hybrid trail-to-city dengan tali quick-lace dan midsole EVA berdensitas ganda.",
            false,
        ),
    ];

    for (
        slug,
        category,
        name,
        brand,
        sku,
        price,
        compare_at_price,
        stock,
        sizes,
        color,
        image_url,
        description,
        is_featured,
    ) in shoes
    {
        Shoe::first_or_create(
            Shoe::slug.eq(slug),
            create!(Shoe {
                category: category.clone(),
                name,
                brand,
                sku,
                price,
                compare_at_price,
                stock,
                sizes,
                color,
                image_url,
                description,
                is_featured,
                is_published: true,
                ..
            }),
        )
        .await?;
    }

    let contents = [
        (
            "promo_bar",
            Some("Promo Spesial"),
            "Gratis Ongkir Seluruh Indonesia",
            Some("Nikmati pengiriman ekspres gratis untuk transaksi minimal Rp 1.000.000 — 100% Produk Original."),
            Some("Lihat Katalog"),
            Some("/#katalog"),
            None,
            1,
        ),
        (
            "hero",
            Some("Koleksi Kurasi 2026"),
            "Melangkah Lebih Jauh dengan Performa & Gaya.",
            Some(
                "Temukan sepatu lari berteknologi pelat karbon, sneaker kulit minimalis, hingga siluet trail tangguh yang dikurasi untuk kenyamanan setiap hari.",
            ),
            Some("Jelajahi Koleksi"),
            Some("/#katalog"),
            Some("/images/shoes/hero-runner.svg"),
            2,
        ),
        (
            "featured_banner",
            Some("Pilihan Editor"),
            "AeroStride Carbon Pro — Ringan, Responsif, Siap Lomba.",
            Some(
                "Dibangun dengan busa nitrogen generasi terbaru dan upper engineered mesh yang memeluk kaki secara presisi.",
            ),
            Some("Lihat Unggulan"),
            Some("/#unggulan"),
            Some("/images/shoes/cobalt-runner.svg"),
            3,
        ),
        (
            "brand_story",
            Some("Jaminan Kualitas STRIDE"),
            "Setiap Pasang Melewati Kurasi Ketat Sebelum Dikirim.",
            Some(
                "Kami bekerja langsung dengan produsen dan distributor resmi untuk memastikan keaslian material, akurasi ukuran, dan pengemasan double-box yang aman.",
            ),
            Some("Masuk ke Panel Admin"),
            Some("/admin"),
            Some("/images/shoes/court-classic.svg"),
            4,
        ),
    ];

    for (section_key, badge, title, subtitle, cta_label, cta_href, image_url, sort_order) in contents {
        StoreContent::first_or_create(
            StoreContent::section_key.eq(section_key),
            create!(StoreContent {
                badge,
                title,
                subtitle,
                cta_label,
                cta_href,
                image_url,
                is_active: true,
                sort_order,
                ..
            }),
        )
        .await?;
    }

    Ok(())
}
