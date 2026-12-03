import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import {
    ArrowRightIcon,
    CartIcon,
    HeadsetIcon,
    HeartIcon,
    PlayIcon,
    RefreshIcon,
    SearchIcon,
    ShieldCheckIcon,
    TruckIcon,
} from '../../components/Icons';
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

const CATEGORY_PREVIEW_FALLBACKS: Record<string, string> = {
    running: '/images/shoes/cobalt-runner.svg',
    lifestyle: '/images/shoes/metro-suede.svg',
    basketball: '/images/shoes/hoops-ignite.svg',
    'trail-outdoor': '/images/shoes/trail-summit.svg',
};

function SplitDisplayTitle({ text, className = '' }: { text: string; className?: string }) {
    const words = text.trim().split(/\s+/);
    if (words.length <= 1) {
        return <span className={className}>{text}</span>;
    }
    const lastWord = words[words.length - 1];
    const lead = words.slice(0, -1).join(' ');

    return (
        <span className={className}>
            {lead} <span className="text-[#8E8C84]">{lastWord}</span>
        </span>
    );
}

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
        <div className="group flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#ECEAE4] transition group-hover:bg-[#E4E1D9]">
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
                    className={`absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-full transition ${
                        wishlisted
                            ? 'bg-[#141414] text-white'
                            : 'bg-white/80 text-[#52514D] backdrop-blur-xs hover:bg-white hover:text-[#141414]'
                    }`}
                >
                    <HeartIcon className="size-3.5" filled={wishlisted} />
                </button>

                {shoe.compare_at_price && shoe.stock > 0 && (
                    <span className="absolute top-3 left-3 rounded-full bg-[#141414] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase">
                        Promo
                    </span>
                )}

                {shoe.stock <= 0 && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#141414]/45">
                        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold tracking-wide text-[#141414] uppercase">
                            Stok Habis
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col pt-3">
                <Link
                    href={`/shoes/${shoe.slug}`}
                    className="line-clamp-1 text-sm font-bold text-[#141414] transition group-hover:text-black/70"
                >
                    {shoe.name}
                </Link>
                <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="text-xs font-semibold text-[#52514D]">{formatRupiah(shoe.price)}</span>
                    {shoe.compare_at_price && (
                        <span className="text-[11px] text-[#9C9A93] line-through">
                            {formatRupiah(shoe.compare_at_price)}
                        </span>
                    )}
                </div>

                <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5" title={shoe.color}>
                        {swatches.map((hex, index) => (
                            <span
                                key={`${shoe.id}-swatch-${index}`}
                                style={{ backgroundColor: hex }}
                                className="size-2.5 rounded-full ring-1 ring-black/15"
                            />
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={handleQuickAdd}
                        disabled={shoe.stock <= 0}
                        aria-label={`Tambah ${shoe.name} ke keranjang`}
                        title={shoe.stock <= 0 ? 'Stok habis' : 'Tambah cepat ke keranjang'}
                        className="inline-flex size-8 items-center justify-center rounded-lg bg-[#141414] text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:bg-black/20"
                    >
                        <CartIcon className="size-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Index({ categories, featuredShoes, shoes, contents, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [activeSlide, setActiveSlide] = useState(0);
    const [wishlistIds, setWishlistIds] = useState<number[]>([]);
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [newsletterAgreed, setNewsletterAgreed] = useState(true);
    const [newsletterDone, setNewsletterDone] = useState(false);

    const promoBar = contents.promo_bar ?? null;
    const hero = contents.hero ?? null;
    const featuredBanner = contents.featured_banner ?? null;
    const brandStory = contents.brand_story ?? null;

    const extraContents = Object.values(contents).filter(
        (item) => !['promo_bar', 'hero', 'featured_banner', 'brand_story'].includes(item.section_key),
    );

    const heroCandidates = (featuredShoes.length > 0 ? featuredShoes : shoes.data).slice(0, 3);
    const currentHeroShoe = heroCandidates[activeSlide] ?? heroCandidates[0] ?? null;

    function toggleWishlist(shoeId: number) {
        setWishlistIds((prev) => (prev.includes(shoeId) ? prev.filter((id) => id !== shoeId) : [...prev, shoeId]));
    }

    function applyFilter(next: { search?: string | null; category?: string | null; sort?: string | null }) {
        const query: Record<string, string> = {};
        const nextSearch = next.search !== undefined ? next.search : filters.search;
        const nextCategory = next.category !== undefined ? next.category : filters.category;
        const nextSort = next.sort !== undefined ? next.sort : filters.sort;

        if (nextSearch) query.search = nextSearch;
        if (nextCategory) query.category = nextCategory;
        if (nextSort) query.sort = nextSort;

        router.get('/', query, { preserveState: true, preserveScroll: true });
    }

    function handleSearchSubmit(event: React.FormEvent) {
        event.preventDefault();
        applyFilter({ search: search.trim() || null });
    }

    function handleNewsletterSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (!newsletterEmail.trim() || !newsletterAgreed) return;
        setNewsletterDone(true);
        setNewsletterEmail('');
    }

    return (
        <StoreLayout promoBar={promoBar} initialSearch={filters.search ?? ''}>
            <Head title="STRIDE. — Kurasi Sepatu & Sneakers Performa" />

            {/* 1. HERO SECTION */}
            <section className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-10 lg:pb-16">
                <div className="grid items-center gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                        <p className="text-[11px] font-bold tracking-[0.2em] text-[#7D7B74] uppercase">
                            {hero?.badge || 'THE NEXT STEP'}
                        </p>
                        <h1 className="font-display mt-3 text-5xl leading-[0.88] font-extrabold tracking-tight text-[#141414] uppercase sm:text-7xl">
                            <SplitDisplayTitle text={hero?.title || "BUILT FOR WHAT'S NEXT"} />
                        </h1>
                        <p className="mt-5 max-w-md text-sm leading-relaxed text-[#6E6C65]">
                            {hero?.subtitle ||
                                'Sneakers terkurasi untuk performa harian dan gaya yang tegas. Kenyamanan, presisi, dan desain ikonik dalam setiap langkah.'}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <Link
                                href={hero?.cta_href || '/#katalog'}
                                className="inline-flex items-center gap-2.5 rounded-lg bg-[#141414] px-6 py-3 text-xs font-semibold text-white transition hover:bg-black/85"
                            >
                                <span>{hero?.cta_label || 'Jelajahi Koleksi'}</span>
                                <ArrowRightIcon className="size-3.5" />
                            </Link>
                        </div>

                        <div className="mt-9 flex items-center gap-3.5">
                            <div className="flex -space-x-2.5">
                                <span className="inline-flex size-8 items-center justify-center rounded-full border-2 border-[#F6F5F2] bg-[#141414] text-[10px] font-bold text-white">
                                    RA
                                </span>
                                <span className="inline-flex size-8 items-center justify-center rounded-full border-2 border-[#F6F5F2] bg-[#6E6C65] text-[10px] font-bold text-white">
                                    DK
                                </span>
                                <span className="inline-flex size-8 items-center justify-center rounded-full border-2 border-[#F6F5F2] bg-[#C8C5BC] text-[10px] font-bold text-[#141414]">
                                    NS
                                </span>
                            </div>
                            <div className="text-xs leading-tight">
                                <p className="font-bold text-[#141414]">10K+</p>
                                <p className="text-[11px] text-[#7D7B74]">Pelanggan Puas</p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                            <div className="relative flex-1">
                                {/* Geometric editorial backdrop shapes matching reference */}
                                <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-3xl bg-[#EFECE6] p-6">
                                    <div className="pointer-events-none absolute top-6 left-8 size-44 rounded-full bg-[#E3DFD6]" />
                                    <div className="pointer-events-none absolute right-6 bottom-6 h-36 w-52 rounded-t-full bg-[#E3DFD6]" />

                                    <img
                                        src={
                                            currentHeroShoe?.image_url ||
                                            hero?.image_url ||
                                            '/images/shoes/hero-runner.svg'
                                        }
                                        alt={currentHeroShoe?.name || hero?.title || 'Hero Sneaker'}
                                        className="relative z-10 max-h-72 w-full -rotate-6 object-contain drop-shadow-xl transition duration-500"
                                    />
                                </div>

                                {currentHeroShoe && (
                                    <div className="mt-4 flex items-center justify-between gap-4 px-1">
                                        <div>
                                            <p className="text-xs font-bold text-[#141414]">{currentHeroShoe.name}</p>
                                            <p className="text-xs font-semibold text-[#6E6C65]">
                                                {formatRupiah(currentHeroShoe.price)}
                                            </p>
                                        </div>
                                        <Link
                                            href={`/shoes/${currentHeroShoe.slug}`}
                                            aria-label={`Lihat ${currentHeroShoe.name}`}
                                            className="inline-flex size-10 items-center justify-center rounded-full bg-[#141414] text-white transition hover:scale-105 hover:bg-black"
                                        >
                                            <ArrowRightIcon className="size-4" />
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Vertical slide index + thumbnails */}
                            {heroCandidates.length > 0 && (
                                <div className="flex items-center justify-between gap-3 sm:flex-col sm:justify-center">
                                    <span className="font-mono text-[11px] font-semibold text-[#7D7B74]">
                                        0{activeSlide + 1} / 0{heroCandidates.length}
                                    </span>
                                    <div className="flex gap-2.5 sm:flex-col">
                                        {heroCandidates.map((item, idx) => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => setActiveSlide(idx)}
                                                aria-label={`Tampilkan ${item.name}`}
                                                className={`size-14 overflow-hidden rounded-xl border p-1.5 transition sm:size-16 ${
                                                    activeSlide === idx
                                                        ? 'border-[#141414] bg-white shadow-xs'
                                                        : 'border-black/10 bg-[#ECEAE4] opacity-75 hover:opacity-100'
                                                }`}
                                            >
                                                <img
                                                    src={item.image_url || '/images/shoes/hero-runner.svg'}
                                                    alt={item.name}
                                                    className="size-full object-contain"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. ABOUT US / BRAND STORY + STATS */}
            <section id="cerita" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid items-center gap-8 rounded-3xl border border-black/8 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
                    <div className="relative lg:col-span-5">
                        <div className="overflow-hidden rounded-2xl bg-[#ECEAE4]">
                            <img
                                src="/images/editorial/about-sneaker.svg"
                                alt={brandStory?.title || 'Detail Kualitas Material STRIDE'}
                                className="aspect-square w-full object-cover"
                            />
                        </div>
                        <div className="absolute -bottom-3 left-4 flex size-20 flex-col items-center justify-center rounded-full border-2 border-white bg-[#141414] text-center text-[9px] font-bold tracking-wider text-white uppercase shadow-md sm:left-6">
                            <span>Kualitas</span>
                            <span className="text-[11px] text-zinc-300">↗</span>
                            <span>Original</span>
                        </div>
                    </div>

                    <div className="lg:col-span-4">
                        <p className="text-[11px] font-bold tracking-[0.2em] text-[#7D7B74] uppercase">
                            {brandStory?.badge || 'TENTANG KAMI'}
                        </p>
                        <h2 className="font-display mt-2 text-3xl leading-[0.94] font-extrabold text-[#141414] uppercase sm:text-4xl">
                            {brandStory?.title || 'MORE THAN SNEAKERS.'}
                        </h2>
                        <p className="mt-4 text-xs leading-relaxed text-[#6E6C65] sm:text-sm">
                            {brandStory?.subtitle ||
                                'Kami percaya sepatu lebih dari sekadar alas kaki — ini adalah gaya hidup dan performa. Setiap pasang melewati kurasi ketat sebelum sampai ke tangan Anda.'}
                        </p>
                        <Link
                            href={brandStory?.cta_href || '/#katalog'}
                            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-black/15 px-4 py-2 text-xs font-semibold text-[#141414] transition hover:border-[#141414] hover:bg-[#F6F5F2]"
                        >
                            <span>{brandStory?.cta_label || 'Pelajari Lebih'}</span>
                            <ArrowRightIcon className="size-3.5" />
                        </Link>
                    </div>

                    <div className="divide-y divide-black/10 border-t border-black/10 pt-4 lg:col-span-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                        <div className="py-4 first:pt-0">
                            <p className="font-display text-3xl font-extrabold text-[#141414]">5K+</p>
                            <p className="text-xs text-[#7D7B74]">Produk Terjual</p>
                        </div>
                        <div className="py-4">
                            <p className="font-display text-3xl font-extrabold text-[#141414]">10K+</p>
                            <p className="text-xs text-[#7D7B74]">Pelanggan Puas</p>
                        </div>
                        <div className="py-4 last:pb-0">
                            <p className="font-display text-3xl font-extrabold text-[#141414]">50+</p>
                            <p className="text-xs text-[#7D7B74]">Koleksi &amp; Rilisan</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. WHY CHOOSE STRIDE (4 VALUE PILLARS) */}
            <section id="keunggulan" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <h2 className="font-display text-3xl font-extrabold text-[#141414] uppercase sm:text-4xl">
                    KENAPA MEMILIH STRIDE?
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-black/8 bg-[#EFECE6]/70 p-4">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#141414] shadow-2xs">
                            <ShieldCheckIcon className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-[#141414]">Produk 100% Autentik</p>
                            <p className="mt-0.5 text-[11px] text-[#6E6C65]">Lolos inspeksi &amp; distributor resmi</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-black/8 bg-[#EFECE6]/70 p-4">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#141414] shadow-2xs">
                            <TruckIcon className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-[#141414]">Pengiriman Ekspres</p>
                            <p className="mt-0.5 text-[11px] text-[#6E6C65]">Dikemas double-box aman ke seluruh ID</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-black/8 bg-[#EFECE6]/70 p-4">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#141414] shadow-2xs">
                            <RefreshIcon className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-[#141414]">Tukar Ukuran Mudah</p>
                            <p className="mt-0.5 text-[11px] text-[#6E6C65]">Garansi penukaran ukuran 7 hari</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-black/8 bg-[#EFECE6]/70 p-4">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#141414] shadow-2xs">
                            <HeadsetIcon className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-[#141414]">Dukungan Khusus</p>
                            <p className="mt-0.5 text-[11px] text-[#6E6C65]">
                                Konsultasi ukuran &amp; stok setiap hari
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. EXPLORE COLLECTIONS */}
            {categories.length > 0 && (
                <section id="koleksi" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <div className="flex items-end justify-between gap-4">
                        <h2 className="font-display text-3xl font-extrabold text-[#141414] uppercase sm:text-4xl">
                            JELAJAHI KOLEKSI
                        </h2>
                        <button
                            type="button"
                            onClick={() => {
                                applyFilter({ category: null });
                                document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52514D] transition hover:text-[#141414]"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRightIcon className="size-3.5" />
                        </button>
                    </div>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {categories.slice(0, 4).map((category) => {
                            const matchingShoe =
                                shoes.data.find((s) => s.category_id === category.id) ||
                                featuredShoes.find((s) => s.category_id === category.id);
                            const previewImage =
                                matchingShoe?.image_url ||
                                CATEGORY_PREVIEW_FALLBACKS[category.slug] ||
                                '/images/shoes/hero-runner.svg';

                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() => {
                                        applyFilter({ category: category.slug });
                                        document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className="group text-left"
                                >
                                    <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#ECEAE4] p-4 transition group-hover:bg-[#E4E1D9]">
                                        <img
                                            src={previewImage}
                                            alt={category.name}
                                            className="size-full object-contain transition duration-300 group-hover:scale-105"
                                        />
                                    </div>
                                    <h3 className="mt-3 text-sm font-bold text-[#141414]">{category.name}</h3>
                                    <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#6E6C65] group-hover:text-[#141414]">
                                        <span>Jelajahi</span>
                                        <ArrowRightIcon className="size-3" />
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 5. FEATURED / BEST SELLERS */}
            {featuredShoes.length > 0 && (
                <section id="unggulan" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-display text-3xl font-extrabold text-[#141414] uppercase sm:text-4xl">
                                {featuredBanner?.title || 'PILIHAN UNGGULAN'}
                            </h2>
                            <p className="mt-1 text-xs text-[#6E6C65] sm:text-sm">
                                {featuredBanner?.subtitle ||
                                    'Model pilihan editor dengan performa dan material terbaik.'}
                            </p>
                        </div>
                        <a
                            href="#katalog"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52514D] transition hover:text-[#141414]"
                        >
                            <span>Lihat Katalog</span>
                            <ArrowRightIcon className="size-3.5" />
                        </a>
                    </div>

                    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {featuredShoes.map((shoe) => (
                            <ShoeCard
                                key={`featured-${shoe.id}`}
                                shoe={shoe}
                                wishlisted={wishlistIds.includes(shoe.id)}
                                onToggleWishlist={toggleWishlist}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* 6. CULTURE EDITORIAL BANNER */}
            <section id="budaya" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid overflow-hidden rounded-3xl border border-black/8 bg-[#EFECE6] lg:grid-cols-12">
                    <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-5 lg:p-12">
                        <p className="text-[11px] font-bold tracking-[0.2em] text-[#7D7B74] uppercase">THE CULTURE</p>
                        <h2 className="font-display mt-2 text-4xl leading-[0.88] font-extrabold text-[#141414] uppercase sm:text-6xl">
                            SNEAKERS MOVE <span className="text-[#8E8C84]">PEOPLE.</span>
                        </h2>
                        <p className="mt-4 text-xs leading-relaxed text-[#6E6C65] sm:text-sm">
                            Dari lintasan lari hingga jalanan kota, sneakers selalu lebih dari sekadar alas kaki — ia
                            menghubungkan komunitas, membangun percaya diri, dan menggerakkan budaya.
                        </p>
                        <div className="mt-7">
                            <a
                                href="#katalog"
                                className="inline-flex items-center gap-2 rounded-lg bg-[#141414] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black/85"
                            >
                                <span>Belanja Katalog</span>
                                <ArrowRightIcon className="size-3.5" />
                            </a>
                        </div>
                    </div>

                    <div className="relative min-h-64 bg-[#D8D5CD] lg:col-span-7">
                        <img
                            src="/images/editorial/culture-street.svg"
                            alt="Sneakers Move People"
                            className="size-full object-cover"
                        />
                        <a
                            href="#katalog"
                            aria-label="Lihat koleksi lengkap"
                            className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-white/90 text-[#141414] shadow-lg backdrop-blur-xs transition hover:scale-105"
                        >
                            <PlayIcon className="ml-0.5 size-6" />
                        </a>
                    </div>
                </div>
            </section>

            {/* 7. INTERACTIVE CATALOG */}
            <section id="katalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h2 className="font-display text-3xl font-extrabold text-[#141414] uppercase sm:text-4xl">
                            KATALOG LENGKAP
                        </h2>
                        <p className="mt-1 text-xs text-[#6E6C65] sm:text-sm">
                            Menampilkan {shoes.total} model sepatu siap kirim.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#8C8A82]" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari nama, brand, warna..."
                                className="w-56 rounded-full border border-black/12 bg-white py-2 pr-4 pl-9 text-xs text-[#141414] outline-none transition focus:border-[#141414]"
                            />
                        </form>

                        <select
                            aria-label="Urutkan katalog"
                            value={filters.sort ?? 'newest'}
                            onChange={(event) => applyFilter({ sort: event.target.value })}
                            className="rounded-full border border-black/12 bg-white px-4 py-2 text-xs font-semibold text-[#141414] outline-none focus:border-[#141414]"
                        >
                            <option value="newest">Terbaru</option>
                            <option value="price_asc">Harga Terendah</option>
                            <option value="price_desc">Harga Tertinggi</option>
                        </select>
                    </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => applyFilter({ category: null })}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                            !filters.category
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
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                filters.category === category.slug
                                    ? 'bg-[#141414] text-white'
                                    : 'border border-black/10 bg-white text-[#52514D] hover:border-black/30 hover:text-[#141414]'
                            }`}
                        >
                            {category.name}
                        </button>
                    ))}
                </div>

                {shoes.data.length === 0 ? (
                    <div className="mt-10 rounded-3xl border border-dashed border-black/15 bg-white p-12 text-center">
                        <p className="text-sm font-bold text-[#141414]">
                            Tidak ada sepatu yang cocok dengan pencarian Anda.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                router.get('/', {}, { preserveState: true });
                            }}
                            className="mt-4 rounded-full bg-[#141414] px-5 py-2 text-xs font-semibold text-white hover:bg-black/85"
                        >
                            Reset Filter
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                            {shoes.data.map((shoe) => (
                                <ShoeCard
                                    key={shoe.id}
                                    shoe={shoe}
                                    wishlisted={wishlistIds.includes(shoe.id)}
                                    onToggleWishlist={toggleWishlist}
                                />
                            ))}
                        </div>
                        <div className="mt-12">
                            <Pagination links={shoes.links} />
                        </div>
                    </>
                )}
            </section>

            {/* EXTRA CMS BLOCKS */}
            {extraContents.length > 0 && (
                <section className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
                    {extraContents.map((block) => (
                        <div
                            key={block.id}
                            className="flex flex-col justify-between gap-6 rounded-3xl border border-black/8 bg-white p-8 sm:flex-row sm:items-center"
                        >
                            <div>
                                {block.badge && (
                                    <span className="text-[11px] font-bold tracking-[0.18em] text-[#7D7B74] uppercase">
                                        {block.badge}
                                    </span>
                                )}
                                <h3 className="font-display mt-1 text-2xl font-extrabold text-[#141414] uppercase">
                                    {block.title}
                                </h3>
                                {block.subtitle && (
                                    <p className="mt-1 max-w-2xl text-xs text-[#6E6C65] sm:text-sm">{block.subtitle}</p>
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

            {/* 8. EXCLUSIVE DROPS + NEWSLETTER DARK BANNER */}
            <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-3xl bg-[#111113] text-white">
                    <img
                        src="/images/editorial/exclusive-drop.svg"
                        alt="Exclusive Drops"
                        className="pointer-events-none absolute inset-0 size-full object-cover opacity-85"
                    />
                    <div className="relative z-10 grid gap-8 bg-gradient-to-r from-[#111113] via-[#111113]/85 to-transparent p-8 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-12">
                        <div className="lg:col-span-6">
                            <p className="text-[11px] font-bold tracking-[0.2em] text-red-400 uppercase">
                                EDISI TERBATAS
                            </p>
                            <h2 className="font-display mt-2 text-4xl leading-[0.88] font-extrabold text-white uppercase sm:text-6xl">
                                EXCLUSIVE DROPS
                            </h2>
                            <p className="mt-3 max-w-md text-xs leading-relaxed text-zinc-300 sm:text-sm">
                                Siluet langka dan stok terbatas. Dapatkan info rilisan terbaru dan voucher diskon 10%
                                untuk pemesanan pertamamu.
                            </p>
                            <div className="mt-6 flex flex-wrap items-center gap-3">
                                <a
                                    href="#katalog"
                                    className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[#141414] transition hover:bg-zinc-200"
                                >
                                    <span>Belanja Sekarang</span>
                                    <ArrowRightIcon className="size-3.5" />
                                </a>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <form
                                onSubmit={handleNewsletterSubmit}
                                className="rounded-2xl border border-white/10 bg-black/55 p-5 backdrop-blur-md"
                            >
                                <p className="text-[10px] font-bold tracking-[0.18em] text-zinc-400 uppercase">
                                    GABUNG KOMUNITAS
                                </p>
                                <p className="font-display mt-1 text-2xl font-extrabold text-white uppercase">
                                    DAPATKAN DISKON 10%
                                </p>
                                <div className="mt-3 flex gap-2">
                                    <input
                                        type="email"
                                        required
                                        value={newsletterEmail}
                                        onChange={(event) => {
                                            setNewsletterEmail(event.target.value);
                                            setNewsletterDone(false);
                                        }}
                                        placeholder="Masukkan email Anda"
                                        className="min-w-0 flex-1 rounded-lg bg-white px-3.5 py-2.5 text-xs text-[#141414] placeholder-[#8C8A82] outline-none"
                                    />
                                    <button
                                        type="submit"
                                        aria-label="Daftar newsletter"
                                        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#141414] transition hover:bg-zinc-200"
                                    >
                                        <ArrowRightIcon className="size-4" />
                                    </button>
                                </div>
                                <label className="mt-3 flex items-center gap-2 text-[11px] text-zinc-300">
                                    <input
                                        type="checkbox"
                                        checked={newsletterAgreed}
                                        onChange={(event) => setNewsletterAgreed(event.target.checked)}
                                        className="size-3.5 rounded border-white/30"
                                    />
                                    <span>Saya bersedia menerima info rilisan &amp; penawaran eksklusif.</span>
                                </label>
                                {newsletterDone && (
                                    <p className="mt-2 text-xs font-semibold text-emerald-400">
                                        Terima kasih! Kode promo STRIDE10 akan dikirimkan ke email Anda.
                                    </p>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </StoreLayout>
    );
}
