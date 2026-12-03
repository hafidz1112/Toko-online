import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import Pagination from '../../../components/Pagination';
import AdminLayout from '../../../layouts/AdminLayout';
import { formatRupiah } from '../../../lib/format';
import type { Category, Paginator, Shoe } from '../../../types/store';

interface Props {
    shoes: Paginator<Shoe>;
    categories: Category[];
    filters: {
        search?: string | null;
        category_id?: number | null;
        status?: string | null;
    };
}

export default function Index({ shoes, categories, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    function applyFilter(next: { search?: string | null; category_id?: string | null; status?: string | null }) {
        const query: Record<string, string> = {};
        const nextSearch = next.search !== undefined ? next.search : (filters.search ?? '');
        const nextCat =
            next.category_id !== undefined ? next.category_id : filters.category_id ? String(filters.category_id) : '';
        const nextStatus = next.status !== undefined ? next.status : (filters.status ?? '');

        if (nextSearch) query.search = nextSearch;
        if (nextCat) query.category_id = nextCat;
        if (nextStatus && nextStatus !== 'all') query.status = nextStatus;

        router.get('/admin/shoes', query, { preserveState: true });
    }

    function handleDelete(shoe: Shoe) {
        if (!window.confirm(`Hapus sepatu "${shoe.name}"?`)) {
            return;
        }
        router.delete(`/admin/shoes/${shoe.id}`);
    }

    return (
        <AdminLayout
            title="Manajemen Produk Sepatu"
            subtitle="Tambah, sunting, atur harga, stok, dan publikasi katalog sepatu."
            actions={
                <Link
                    href="/admin/shoes/create"
                    className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-500"
                >
                    + Tambah Sepatu
                </Link>
            }
        >
            <Head title="Kelola Sepatu — Admin STRIDE" />

            <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                <div className="flex flex-wrap items-center gap-3">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            applyFilter({ search: search.trim() || null });
                        }}
                        className="flex flex-1 gap-2"
                    >
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari nama, brand, atau SKU..."
                            className="w-full min-w-52 rounded-xl border border-zinc-300 px-3.5 py-2 text-xs outline-none focus:border-zinc-900"
                        />
                        <button
                            type="submit"
                            className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                        >
                            Cari
                        </button>
                    </form>

                    <select
                        value={filters.category_id ? String(filters.category_id) : ''}
                        onChange={(event) => applyFilter({ category_id: event.target.value || null })}
                        className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.status ?? 'all'}
                        onChange={(event) => applyFilter({ status: event.target.value })}
                        className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700"
                    >
                        <option value="all">Semua Status</option>
                        <option value="published">Dipublikasikan</option>
                        <option value="draft">Draft / Tersembunyi</option>
                        <option value="low_stock">Stok Menipis (≤ 5)</option>
                    </select>
                </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-zinc-200 text-left text-xs">
                        <thead className="bg-zinc-50 font-semibold text-zinc-600 uppercase">
                            <tr>
                                <th className="px-4 py-3.5">Produk</th>
                                <th className="px-4 py-3.5">Kategori</th>
                                <th className="px-4 py-3.5">Harga</th>
                                <th className="px-4 py-3.5">Stok</th>
                                <th className="px-4 py-3.5">Status</th>
                                <th className="px-4 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {shoes.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-zinc-500">
                                        Tidak ada data sepatu yang sesuai.
                                    </td>
                                </tr>
                            ) : (
                                shoes.data.map((shoe) => (
                                    <tr key={shoe.id} className="hover:bg-zinc-50/70">
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={shoe.image_url || '/images/shoes/hero-runner.svg'}
                                                    alt={shoe.name}
                                                    className="size-11 shrink-0 rounded-lg object-cover"
                                                />
                                                <div>
                                                    <p className="text-sm font-bold text-zinc-900">{shoe.name}</p>
                                                    <p className="text-zinc-500">
                                                        {shoe.brand} · {shoe.sku}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 text-zinc-700">{shoe.category?.name ?? '-'}</td>
                                        <td className="px-4 py-3.5 font-semibold text-zinc-900">
                                            {formatRupiah(shoe.price)}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                                                    shoe.stock <= 5
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-zinc-100 text-zinc-700'
                                                }`}
                                            >
                                                {shoe.stock} psg
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex flex-wrap gap-1.5">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                                                        shoe.is_published
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-zinc-100 text-zinc-600'
                                                    }`}
                                                >
                                                    {shoe.is_published ? 'Aktif' : 'Draft'}
                                                </span>
                                                {shoe.is_featured && (
                                                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 font-semibold text-orange-700">
                                                        Unggulan
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link
                                                    href={`/shoes/${shoe.slug}`}
                                                    className="rounded-lg border border-zinc-200 px-2.5 py-1.5 font-semibold text-zinc-600 hover:bg-zinc-100"
                                                >
                                                    Lihat
                                                </Link>
                                                <Link
                                                    href={`/admin/shoes/${shoe.id}/edit`}
                                                    className="rounded-lg border border-zinc-200 px-2.5 py-1.5 font-semibold text-zinc-800 hover:bg-zinc-100"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(shoe)}
                                                    className="rounded-lg border border-rose-200 px-2.5 py-1.5 font-semibold text-rose-600 hover:bg-rose-50"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination links={shoes.links} />
            </div>
        </AdminLayout>
    );
}
