import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import { HeartIcon, SearchIcon } from '../../components/Icons';
import Pagination from '../../components/Pagination';
import ShoeCard from '../../components/ShoeCard';
import StoreLayout from '../../layouts/StoreLayout';
import { useWishlist } from '../../lib/wishlist';
import type { Category, Paginator, Shoe } from '../../types/store';

interface Props {
    categories: Category[];
    brands: string[];
    shoes: Paginator<Shoe>;
    filters: {
        search?: string | null;
        category?: string | null;
        brand?: string | null;
        availability?: string | null;
        sort?: string | null;
    };
}

export default function Catalog({ categories, brands, shoes, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [onlyWishlist, setOnlyWishlist] = useState(false);
    const { wishlistIds, toggleWishlist } = useWishlist();

    const hasActiveFilter = Boolean(
        filters.search || filters.category || filters.brand || filters.availability === 'available' || filters.sort,
    );

    const visibleShoes = onlyWishlist ? shoes.data.filter((shoe) => wishlistIds.includes(shoe.id)) : shoes.data;

    function applyFilter(next: {
        search?: string | null;
        category?: string | null;
        brand?: string | null;
        availability?: string | null;
        sort?: string | null;
    }) {
        const query: Record<string, string> = {};
        const nextSearch = next.search !== undefined ? next.search : filters.search;
        const nextCategory = next.category !== undefined ? next.category : filters.category;
        const nextBrand = next.brand !== undefined ? next.brand : filters.brand;
        const nextAvailability = next.availability !== undefined ? next.availability : filters.availability;
        const nextSort = next.sort !== undefined ? next.sort : filters.sort;

        if (nextSearch) query.search = nextSearch;
        if (nextCategory) query.category = nextCategory;
        if (nextBrand) query.brand = nextBrand;
        if (nextAvailability === 'available') query.availability = nextAvailability;
        if (nextSort && nextSort !== 'newest') query.sort = nextSort;

        setOnlyWishlist(false);
        router.get('/catalog', query, { preserveState: true, preserveScroll: true });
    }

    function handleSearchSubmit(event: React.FormEvent) {
        event.preventDefault();
        applyFilter({ search: search.trim() || null });
    }

    function resetAll() {
        setOnlyWishlist(false);
        setSearch('');
        router.get('/catalog', {}, { preserveState: true });
    }

    return (
        <StoreLayout initialSearch={filters.search ?? ''}>
            <Head title="Semua Katalog Sepatu — STRIDE." />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <nav className="flex items-center gap-2 text-xs text-[#6E6C65]">
                    <Link href="/" className="hover:text-[#141414]">
                        Beranda
                    </Link>
                    <span>/</span>
                    <span className="font-semibold text-[#141414]">Katalog</span>
                </nav>

                <div className="mt-4 flex flex-col gap-4 border-b border-black/10 pb-6 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-[#141414]">Semua Katalog Sepatu</h1>
                        <p className="mt-1.5 text-sm text-[#52514D]">
                            {onlyWishlist
                                ? `Menampilkan ${visibleShoes.length} sepatu favorit di halaman ini.`
                                : `Menampilkan ${shoes.data.length} dari ${shoes.total} model sepatu tersedia.`}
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

                        {brands.length > 0 && (
                            <select
                                aria-label="Filter brand"
                                value={filters.brand ?? ''}
                                onChange={(event) => applyFilter({ brand: event.target.value || null })}
                                className="rounded-lg border border-black/12 bg-white px-3 py-2 text-xs font-semibold text-[#141414] outline-none focus:border-[#141414]"
                            >
                                <option value="">Semua Brand</option>
                                {brands.map((brand) => (
                                    <option key={brand} value={brand}>
                                        {brand}
                                    </option>
                                ))}
                            </select>
                        )}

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

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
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
                            Semua Kategori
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

                    <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-[#141414]">
                            <input
                                type="checkbox"
                                checked={filters.availability === 'available'}
                                onChange={(event) =>
                                    applyFilter({ availability: event.target.checked ? 'available' : 'all' })
                                }
                                className="size-3.5 rounded border-black/25 text-[#141414]"
                            />
                            <span>Stok Tersedia</span>
                        </label>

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

                        {hasActiveFilter && (
                            <button
                                type="button"
                                onClick={resetAll}
                                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#6E6C65] hover:text-[#141414] hover:underline"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {visibleShoes.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-dashed border-black/15 bg-white p-12 text-center">
                        <p className="text-sm font-semibold text-[#141414]">
                            {onlyWishlist
                                ? 'Belum ada sepatu favorit di halaman katalog ini.'
                                : 'Tidak ada sepatu yang cocok dengan filter yang dipilih.'}
                        </p>
                        <button
                            type="button"
                            onClick={resetAll}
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
            </div>
        </StoreLayout>
    );
}
