import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { ArrowRightIcon, CartIcon, HeartIcon, SearchIcon } from '../../components/Icons';
import Pagination from '../../components/Pagination';
import StoreLayout from '../../layouts/StoreLayout';
import { formatRupiah, getShoeSwatches, parseSizes } from '../../lib/format';
import type { Category, Paginator, Shoe, StoreContent } from '../../types/store';

interface Props {
    categories: Category[];
    featuredShoes: Shoe[];
    shoes: Paginator<Shoe>;
    contents: Record<string, StoreContent>;
    filters: {
        search?: string | null;
        category?: string | null;
        sort?: string | null;
    };
}

const WISHLIST_STORAGE_KEY = 'stride:wishlist';

const CATEGORY_PREVIEW_FALLBACKS: Record<string, string> = {
    running: '/images/shoes/cobalt-runner.svg',
    lifestyle: '/images/shoes/metro-suede.svg',
    basketball: '/images/shoes/hoops-ignite.svg',
    'trail-outdoor': '/images/shoes/trail-summit.svg',
};

function ShoeCard({
    shoe,
    wishlisted,
    onToggleWishlist,
}: {
    shoe: Shoe;
    wishlisted: boolean;
    onToggleWishlist: (shoeId: number) => void;
}) {
    const sizes = parseSizes(shoe.sizes);
    const swatches = getShoeSwatches(shoe.color);

    function handleQuickAdd(event: React.MouseEvent) {
        event.preventDefault();
        event.stopPropagation();

        if (shoe.stock <= 0) {
            router.get(`/shoes/${shoe.slug}`);
            return;
        }

        router.post(
            '/cart',
            {
                shoe_id: shoe.id,
                size: sizes[0] ?? '42',
                quantity: 1,
            },
            { preserveScroll: true },
        );
    }

    return (
        <article className="group flex flex-col rounded-2xl border border-black/8 bg-white p-3 transition hover:border-black/20">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#ECEAE4]">
                <Link href={`/shoes/${shoe.slug}`} className="block size-full p-4">
                    <img
                        src={shoe.image_url || '/images/shoes/hero-runner.svg'}
                        alt={shoe.name}
                        className="size-full object-contain transition duration-300 group-hover:scale-105"
                    />
                </Link>

                <button
                    type="button"
                    aria-label={`Simpan ${shoe.name} ke favorit`}
                    onClick={() => onToggleWishlist(shoe.id)}
                    className={`absolute top-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-full transition ${
                        wishlisted
                            ? 'bg-[#141414] text-white'
                            : 'bg-white/85 text-[#52514D] backdrop-blur-xs hover:bg-white hover:text-[#141414]'
                    }`}
                >
                    <HeartIcon className="size-3.5" filled={wishlisted} />
                </button>

                {shoe.compare_at_price && shoe.stock > 0 && (
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-[#141414] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
                        Promo
                    </span>
                )}

                {shoe.stock <= 0 && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#141414]/45">
                        <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141414]">
                            Stok Habis
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#6E6C65]">
                    <span className="tracking-wider uppercase">{shoe.brand}</span>
                    <span>{sizes.length} ukuran</span>
                </div>

                <Link
                    href={`/shoes/${shoe.slug}`}
                    className="mt-1 line-clamp-1 text-[15px] font-semibold text-[#141414] transition group-hover:text-black/70"
                >
                    {shoe.name}
                </Link>

                <div className="mt-1 flex items-center gap-2">
                    <div className="flex items-center gap-1">
                        {swatches.map((hex, index) => (
                            <span
                                key={`${shoe.id}-swatch-${index}`}
                                style={{ backgroundColor: hex }}
                                className="size-2 rounded-full ring-1 ring-black/15"
                            />
                        ))}
                    </div>
                    <span className="line-clamp-1 text-xs text-[#6E6C65]">{shoe.color}</span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-black/6 pt-3">
                    <div className="min-w-0">
                        <p className="text-sm font-bold text-[#141414]">{formatRupiah(shoe.price)}</p>
                        {shoe.compare_at_price && (
                            <p className="text-[11px] text-[#8C8A82] line-through">
                                {formatRupiah(shoe.compare_at_price)}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleQuickAdd}
                        disabled={shoe.stock <= 0}
                        aria-label={`Tambah ${shoe.name} ke keranjang`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#141414] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:bg-black/20"
                    >
                        <CartIcon className="size-3.5" />
                        <span>{shoe.stock <= 0 ? 'Habis' : 'Beli'}</span>
                    </button>
                </div>
            </div>
        </article>
    );
}

export default function Index({ categories, featuredShoes, shoes, contents, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [activeSlide, setActiveSlide] = useState(0);
    const [wishlistIds, setWishlistIds] = useState<number[]>([]);
    const [onlyWishlist, setOnlyWishlist] = useState(false);

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                setWishlistIds(parsed.filter((id): id is number => typeof id === 'number'));
            }
        } catch {
            // Ignore malformed localStorage entries.
        }
    }, []);

    const promoBar = contents.promo_bar ?? null;
    const hero = contents.hero ?? null;
    const featuredBanner = contents.featured_banner ?? null;
    const brandStory = contents.brand_story ?? null;

    const extraContents = Object.values(contents).filter(
        (item) => !['promo_bar', 'hero', 'featured_banner', 'brand_story'].includes(item.section_key),
    );

    const heroCandidates = (featuredShoes.length > 0 ? featuredShoes : shoes.data).slice(0, 3);
    const currentHeroShoe = heroCandidates[activeSlide] ?? heroCandidates[0] ?? null;
    const isFiltering = Boolean(filters.search || filters.category);

    const visibleShoes = onlyWishlist ? shoes.data.filter((shoe) => wishlistIds.includes(shoe.id)) : shoes.data;

    function toggleWishlist(shoeId: number) {
        setWishlistIds((prev) => {
            const next = prev.includes(shoeId) ? prev.filter((id) => id !== shoeId) : [...prev, shoeId];
            try {
                window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
            } catch {
                // Ignore storage quota errors.
            }
            return next;
        });
    }

    function applyFilter(next: { search?: string | null; category?: string | null; sort?: string | null }) {
        const query: Record<string, string> = {};
        const nextSearch = next.search !== undefined ? next.search : filters.search;
        const nextCategory = next.category !== undefined ? next.category : filters.category;
        const nextSort = next.sort !== undefined ? next.sort : filters.sort;

        if (nextSearch) query.search = nextSearch;
        if (nextCategory) query.category = nextCategory;
        if (nextSort) query.sort = nextSort;

        setOnlyWishlist(false);
        router.get('/', query, { preserveState: true, preserveScroll: true });
    }

    function handleSearchSubmit(event: React.FormEvent) {
        event.preventDefault();
        applyFilter({ search: search.trim() || null });
    }

    return (
        <StoreLayout promoBar={promoBar} initialSearch={filters.search ?? ''}>
            <Head title="STRIDE. — Toko Sepatu Kurasi & Performa" />

            {/* 1. HERO EDITORIAL */}
            <section className="border-b border-black/10">
                <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-14">
                    <div className="lg:col-span-5">
                        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6E6C65] uppercase">
                            {hero?.badge || 'Koleksi Kurasi 2026'}
                        </p>
                        <h1 className="mt-3 text-4xl leading-[1.08] font-bold tracking-tight text-[#141414] sm:text-5xl">
                            {hero?.title || 'Melangkah Lebih Jauh dengan Performa & Gaya.'}
                        </h1>
                        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#52514D] sm:text-base">
                            {hero?.subtitle ||
                                'Sepatu lari, sneaker kulit minimalis, hingga siluet trail yang dikurasi untuk kenyamanan dan ketahanan pemakaian harian.'}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <Link
                                href={hero?.cta_href || '/#katalog'}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#141414] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/85"
                            >
                                <span>{hero?.cta_label || 'Jelajahi Koleksi'}</span>
                                <ArrowRightIcon className="size-4" />
                            </Link>
                            {currentHeroShoe && (
                                <Link
                                    href={`/shoes/${currentHeroShoe.slug}`}
                                    className="inline-flex items-center rounded-lg border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-[#141414] transition hover:border-[#141414]"
                                >
                                    Lihat {currentHeroShoe.brand}
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <div className="rounded-2xl border border-black/8 bg-[#ECEAE4] p-5 sm:p-8">
                            <div className="flex aspect-[16/10] items-center justify-center">
                                <img
                                    src={
                                        currentHeroShoe?.image_url || hero?.image_url || '/images/shoes/hero-runner.svg'
                                    }
                                    alt={currentHeroShoe?.name || hero?.title || 'Sepatu Pilihan'}
                                    className="max-h-72 w-full object-contain drop-shadow-lg transition duration-300"
                                />
                            </div>

                            {currentHeroShoe && (
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-black/8 pt-4">
                                    <div>
                                        <p className="text-[11px] font-semibold tracking-wider text-[#6E6C65] uppercase">
                                            {currentHeroShoe.brand} · {currentHeroShoe.color}
                                        </p>
                                        <Link
                                            href={`/shoes/${currentHeroShoe.slug}`}
                                            className="mt-0.5 block text-base font-bold text-[#141414] hover:underline"
                                        >
                                            {currentHeroShoe.name}
                                        </Link>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-bold text-[#141414]">
                                            {formatRupiah(currentHeroShoe.price)}
                                        </span>
                                        <Link
                                            href={`/shoes/${currentHeroShoe.slug}`}
                                            aria-label={`Lihat ${currentHeroShoe.name}`}
                                            className="inline-flex size-9 items-center justify-center rounded-lg bg-[#141414] text-white transition hover:bg-black/85"
                                        >
                                            <ArrowRightIcon className="size-4" />
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        {heroCandidates.length > 1 && (
                            <div className="mt-3 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    {heroCandidates.map((item, idx) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setActiveSlide(idx)}
                                            aria-label={`Tampilkan ${item.name}`}
                                            className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition ${
                                                activeSlide === idx
                                                    ? 'border-[#141414] bg-white'
                                                    : 'border-black/8 bg-white/60 opacity-75 hover:opacity-100'
                                            }`}
                                        >
                                            <img
                                                src={item.image_url || '/images/shoes/hero-runner.svg'}
                                                alt={item.name}
                                                className="size-8 rounded object-contain"
                                            />
                                            <span className="hidden max-w-28 truncate text-xs font-semibold text-[#141414] sm:inline">
                                                {item.name}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                <span className="font-mono text-xs font-medium text-[#6E6C65]">
                                    0{activeSlide + 1} / 0{heroCandidates.length}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* 2. KATEGORI KOLEKSI */}
            {categories.length > 0 && (
                <section id="koleksi" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-lg font-bold tracking-tight text-[#141414]">Kategori</h2>
                        {filters.category && (
                            <button
                                type="button"
                                onClick={() => applyFilter({ category: null })}
                                className="text-xs font-semibold text-[#52514D] hover:text-[#141414] hover:underline"
                            >
                                Tampilkan Semua
                            </button>
                        )}
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {categories.map((category) => {
                            const matchingShoe =
                                shoes.data.find((s) => s.category_id === category.id) ||
                                featuredShoes.find((s) => s.category_id === category.id);
                            const previewImage =
                                matchingShoe?.image_url ||
                                CATEGORY_PREVIEW_FALLBACKS[category.slug] ||
                                '/images/shoes/hero-runner.svg';
                            const active = filters.category === category.slug;

                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() => applyFilter({ category: active ? null : category.slug })}
                                    className={`flex items-center gap-3.5 rounded-xl border p-3 text-left transition ${
                                        active
                                            ? 'border-[#141414] bg-[#EFECE6]'
                                            : 'border-black/8 bg-white hover:border-black/25'
                                    }`}
                                >
                                    <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-[#ECEAE4] p-1.5">
                                        <img
                                            src={previewImage}
                                            alt={category.name}
                                            className="size-full object-contain"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-[#141414]">{category.name}</p>
                                        <p className="mt-0.5 line-clamp-1 text-xs text-[#6E6C65]">
                                            {category.description || 'Lihat koleksi'}
                                        </p>
                                    </div>
                                    <ArrowRightIcon className="size-3.5 shrink-0 text-[#6E6C65]" />
                                </button>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 3. SOROTAN EDITOR (tampil rapi tanpa duplikasi grid 4 kolom) */}
            {!isFiltering && featuredShoes.length > 0 && (
                <section id="unggulan" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
                    <div className="grid gap-6 rounded-2xl border border-black/8 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
                        <div className="lg:col-span-5">
                            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6E6C65] uppercase">
                                {featuredBanner?.badge || 'Pilihan Editor'}
                            </p>
                            <h2 className="mt-2 text-2xl leading-snug font-bold tracking-tight text-[#141414]">
                                {featuredBanner?.title || 'Model Unggulan Minggu Ini'}
                            </h2>
                            {featuredBanner?.subtitle && (
                                <p className="mt-2.5 text-sm leading-relaxed text-[#52514D]">
                                    {featuredBanner.subtitle}
                                </p>
                            )}
                            <Link
                                href={`/shoes/${featuredShoes[0].slug}`}
                                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#141414] underline decoration-black/30 underline-offset-4 hover:decoration-[#141414]"
                            >
                                <span>Lihat {featuredShoes[0].name}</span>
                                <ArrowRightIcon className="size-4" />
                            </Link>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                            {featuredShoes.slice(0, 4).map((shoe) => (
                                <Link
                                    key={`spotlight-${shoe.id}`}
                                    href={`/shoes/${shoe.slug}`}
                                    className="flex items-center gap-3.5 rounded-xl border border-black/8 bg-[#F6F5F2] p-3 transition hover:border-[#141414] hover:bg-white"
                                >
                                    <div className="size-16 shrink-0 rounded-lg bg-[#ECEAE4] p-1.5">
                                        <img
                                            src={shoe.image_url || '/images/shoes/hero-runner.svg'}
                                            alt={shoe.name}
                                            className="size-full object-contain"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-semibold tracking-wider text-[#6E6C65] uppercase">
                                            {shoe.brand}
                                        </p>
                                        <p className="truncate text-sm font-semibold text-[#141414]">{shoe.name}</p>
                                        <p className="mt-0.5 text-xs font-bold text-[#52514D]">
                                            {formatRupiah(shoe.price)}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 4. KATALOG UTAMA */}
            <section id="katalog" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-4 border-b border-black/10 pb-5 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-[#141414]">Katalog Sepatu</h2>
                        <p className="mt-1 text-sm text-[#6E6C65]">
                            {onlyWishlist
                                ? `Menampilkan ${visibleShoes.length} sepatu favorit di halaman ini.`
                                : `${shoes.total} model tersedia untuk dipesan.`}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:flex-initial">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#7D7B74]" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari nama, brand, warna..."
                                className="w-full rounded-lg border border-black/12 bg-white py-2 pr-3 pl-9 text-xs text-[#141414] outline-none transition focus:border-[#141414] sm:w-56"
                            />
                        </form>

                        <select
                            aria-label="Urutkan katalog"
                            value={filters.sort ?? 'newest'}
                            onChange={(event) => applyFilter({ sort: event.target.value })}
                            className="rounded-lg border border-black/12 bg-white px-3 py-2 text-xs font-semibold text-[#141414] outline-none focus:border-[#141414]"
                        >
                            <option value="newest">Terbaru</option>
                            <option value="price_asc">Harga Terendah</option>
                            <option value="price_desc">Harga Tertinggi</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => applyFilter({ category: null })}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                !filters.category && !onlyWishlist
                                    ? 'bg-[#141414] text-white'
                                    : 'border border-black/10 bg-white text-[#52514D] hover:border-black/30 hover:text-[#141414]'
                            }`}
                        >
                            Semua
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() => applyFilter({ category: category.slug })}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                    filters.category === category.slug && !onlyWishlist
                                        ? 'bg-[#141414] text-white'
                                        : 'border border-black/10 bg-white text-[#52514D] hover:border-black/30 hover:text-[#141414]'
                                }`}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>

                    {wishlistIds.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setOnlyWishlist((prev) => !prev)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                onlyWishlist
                                    ? 'border-[#141414] bg-[#141414] text-white'
                                    : 'border-black/10 bg-white text-[#141414] hover:border-black/30'
                            }`}
                        >
                            <HeartIcon className="size-3.5" filled={onlyWishlist} />
                            <span>Favorit ({wishlistIds.length})</span>
                        </button>
                    )}
                </div>

                {visibleShoes.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center">
                        <p className="text-sm font-semibold text-[#141414]">
                            {onlyWishlist
                                ? 'Belum ada sepatu favorit di halaman katalog ini.'
                                : 'Tidak ada sepatu yang cocok dengan pencarian Anda.'}
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setOnlyWishlist(false);
                                setSearch('');
                                router.get('/', {}, { preserveState: true });
                            }}
                            className="mt-4 rounded-lg bg-[#141414] px-4 py-2 text-xs font-semibold text-white hover:bg-black/85"
                        >
                            Reset Filter
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {visibleShoes.map((shoe) => (
                                <ShoeCard
                                    key={shoe.id}
                                    shoe={shoe}
                                    wishlisted={wishlistIds.includes(shoe.id)}
                                    onToggleWishlist={toggleWishlist}
                                />
                            ))}
                        </div>
                        <div className="mt-10">
                            <Pagination links={shoes.links} />
                        </div>
                    </>
                )}
            </section>

            {/* KONTEN TAMBAHAN DARI CMS ADMIN */}
            {extraContents.length > 0 && (
                <section className="mx-auto max-w-7xl space-y-4 px-4 pt-12 sm:px-6 lg:px-8">
                    {extraContents.map((block) => (
                        <div
                            key={block.id}
                            className="flex flex-col justify-between gap-5 rounded-2xl border border-black/8 bg-white p-6 sm:flex-row sm:items-center sm:p-8"
                        >
                            <div>
                                {block.badge && (
                                    <span className="text-[11px] font-semibold tracking-wider text-[#6E6C65] uppercase">
                                        {block.badge}
                                    </span>
                                )}
                                <h3 className="mt-1 text-xl font-bold text-[#141414]">{block.title}</h3>
                                {block.subtitle && (
                                    <p className="mt-1 max-w-2xl text-sm text-[#52514D]">{block.subtitle}</p>
                                )}
                            </div>
                            {block.cta_label && block.cta_href && (
                                <Link
                                    href={block.cta_href}
                                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#141414] px-5 py-2.5 text-xs font-semibold text-white hover:bg-black/85"
                                >
                                    <span>{block.cta_label}</span>
                                    <ArrowRightIcon className="size-3.5" />
                                </Link>
                            )}
                        </div>
                    ))}
                </section>
            )}

            {/* 5. CERITA BRAND & STANDAR LAYANAN */}
            <section id="cerita" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
                <div className="grid gap-8 rounded-2xl border border-black/8 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10">
                    <div className="lg:col-span-5">
                        <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#ECEAE4] p-4">
                            <img
                                src={brandStory?.image_url || '/images/shoes/court-classic.svg'}
                                alt={brandStory?.title || 'Kurasi STRIDE'}
                                className="size-full object-contain"
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6E6C65] uppercase">
                            {brandStory?.badge || 'Jaminan Kualitas STRIDE'}
                        </p>
                        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#141414] sm:text-3xl">
                            {brandStory?.title || 'Setiap Pasang Melewati Kurasi Ketat Sebelum Dikirim.'}
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-[#52514D]">
                            {brandStory?.subtitle ||
                                'Kami bekerja langsung dengan produsen dan distributor resmi untuk memastikan keaslian material, akurasi ukuran, dan pengemasan double-box yang aman.'}
                        </p>

                        <dl className="mt-6 grid gap-4 border-t border-black/10 pt-5 text-sm sm:grid-cols-3">
                            <div>
                                <dt className="font-semibold text-[#141414]">100% Original</dt>
                                <dd className="mt-0.5 text-xs text-[#6E6C65]">Lolos inspeksi sebelum dikirim</dd>
                            </div>
                            <div>
                                <dt className="font-semibold text-[#141414]">Double-Box Aman</dt>
                                <dd className="mt-0.5 text-xs text-[#6E6C65]">Kotak sepatu tetap rapi saat tiba</dd>
                            </div>
                            <div>
                                <dt className="font-semibold text-[#141414]">Tukar Ukuran</dt>
                                <dd className="mt-0.5 text-xs text-[#6E6C65]">Garansi penukaran dalam 7 hari</dd>
                            </div>
                        </dl>

                        {brandStory?.cta_label && brandStory?.cta_href && (
                            <Link
                                href={brandStory.cta_href}
                                className="mt-6 inline-flex items-center gap-2 rounded-lg border border-black/15 px-4 py-2 text-xs font-semibold text-[#141414] transition hover:border-[#141414]"
                            >
                                <span>{brandStory.cta_label}</span>
                                <ArrowRightIcon className="size-3.5" />
                            </Link>
                        )}
                    </div>
                </div>
            </section>
        </StoreLayout>
    );
}
