import { Form, Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import AdminLayout from '../../../layouts/AdminLayout';
import type { Category } from '../../../types/store';

function CategoryRow({ category }: { category: Category }) {
    const [editing, setEditing] = useState(false);
    const { data, setData, put, processing, errors } = useForm({
        name: category.name,
        slug: category.slug,
        description: category.description ?? '',
        sort_order: category.sort_order,
    });

    function saveEdit(event: React.FormEvent) {
        event.preventDefault();
        put(`/admin/categories/${category.id}`, {
            onSuccess: () => setEditing(false),
        });
    }

    function handleDelete() {
        if (!window.confirm(`Hapus kategori "${category.name}"?`)) {
            return;
        }
        router.delete(`/admin/categories/${category.id}`);
    }

    if (editing) {
        return (
            <form onSubmit={saveEdit} className="space-y-3 rounded-2xl border border-orange-200 bg-orange-50/40 p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                        <input
                            type="text"
                            required
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
                            placeholder="Nama kategori"
                        />
                        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                    </div>
                    <div>
                        <input
                            type="text"
                            value={data.slug}
                            onChange={(event) => setData('slug', event.target.value)}
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
                            placeholder="Slug"
                        />
                        {errors.slug && <p className="mt-1 text-xs text-rose-600">{errors.slug}</p>}
                    </div>
                    <div>
                        <input
                            type="number"
                            min={0}
                            value={data.sort_order}
                            onChange={(event) => setData('sort_order', Number.parseInt(event.target.value, 10) || 0)}
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
                            placeholder="Urutan"
                        />
                    </div>
                </div>
                <input
                    type="text"
                    value={data.description}
                    onChange={(event) => setData('description', event.target.value)}
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
                    placeholder="Deskripsi singkat"
                />
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                        Simpan
                    </button>
                </div>
            </form>
        );
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4">
            <div>
                <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-bold text-zinc-900">{category.name}</h3>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600">
                        /{category.slug}
                    </span>
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700">
                        {category.shoes_count ?? 0} sepatu
                    </span>
                </div>
                {category.description && <p className="mt-1 text-xs text-zinc-500">{category.description}</p>}
            </div>

            <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400">Urutan #{category.sort_order}</span>
                <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                    Edit
                </button>
                <button
                    type="button"
                    onClick={handleDelete}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                    Hapus
                </button>
            </div>
        </div>
    );
}

export default function Index({ categories }: { categories: Category[] }) {
    return (
        <AdminLayout
            title="Kategori Sepatu"
            subtitle="Kelola kategori produk untuk navigasi filter di halaman etalase."
        >
            <Head title="Kategori — Admin STRIDE" />

            <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                        <h2 className="text-base font-bold text-zinc-900">Tambah Kategori Baru</h2>
                        <Form action="/admin/categories" method="post" resetOnSuccess className="mt-4 space-y-3">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label className="block text-xs font-semibold text-zinc-700">
                                            Nama Kategori
                                        </label>
                                        <input
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="Slip-On & Sandals"
                                            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                                        />
                                        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-zinc-700">
                                            Slug (opsional)
                                        </label>
                                        <input
                                            name="slug"
                                            type="text"
                                            placeholder="slip-on-sandals"
                                            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                                        />
                                        {errors.slug && <p className="mt-1 text-xs text-rose-600">{errors.slug}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-zinc-700">
                                            Urutan Tampil
                                        </label>
                                        <input
                                            name="sort_order"
                                            type="number"
                                            min={0}
                                            defaultValue={categories.length + 1}
                                            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-zinc-700">Deskripsi</label>
                                        <textarea
                                            name="description"
                                            rows={3}
                                            placeholder="Deskripsi singkat kategori..."
                                            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan Kategori'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>

                <div className="space-y-3 lg:col-span-8">
                    {categories.map((category) => (
                        <CategoryRow key={category.id} category={category} />
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
