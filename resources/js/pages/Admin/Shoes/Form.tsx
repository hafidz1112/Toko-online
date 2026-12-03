import { Head, Link, useForm } from '@inertiajs/react';

import AdminLayout from '../../../layouts/AdminLayout';
import type { Category, Shoe } from '../../../types/store';

interface Props {
    shoe: Shoe | null;
    categories: Category[];
}

const PRESET_IMAGES = [
    { label: 'Runner Crimson', url: '/images/shoes/hero-runner.svg' },
    { label: 'Runner Cobalt', url: '/images/shoes/cobalt-runner.svg' },
    { label: 'Court Classic', url: '/images/shoes/court-classic.svg' },
    { label: 'Metro Suede', url: '/images/shoes/metro-suede.svg' },
    { label: 'Hoops Ignite', url: '/images/shoes/hoops-ignite.svg' },
    { label: 'Trail Summit', url: '/images/shoes/trail-summit.svg' },
];

export default function Form({ shoe, categories }: Props) {
    const isEditing = shoe !== null;

    const { data, setData, post, put, processing, errors } = useForm({
        category_id: shoe?.category_id ?? categories[0]?.id ?? 0,
        name: shoe?.name ?? '',
        slug: shoe?.slug ?? '',
        brand: shoe?.brand ?? '',
        sku: shoe?.sku ?? '',
        price: shoe?.price ?? '',
        compare_at_price: shoe?.compare_at_price ?? '',
        stock: shoe?.stock ?? 10,
        sizes: shoe?.sizes ?? '39, 40, 41, 42, 43, 44',
        color: shoe?.color ?? '',
        image: null as File | null,
        image_url: shoe?.image_url ?? '/images/shoes/hero-runner.svg',
        description: shoe?.description ?? '',
        is_featured: shoe?.is_featured ?? false,
        is_published: shoe?.is_published ?? true,
    });

    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        if (isEditing) {
            put(`/admin/shoes/${shoe.id}`);
        } else {
            post('/admin/shoes');
        }
    }

    return (
        <AdminLayout
            title={isEditing ? `Edit: ${shoe.name}` : 'Tambah Sepatu Baru'}
            subtitle="Lengkapi detail produk, harga, ukuran, serta unggah gambar sepatu."
            actions={
                <Link
                    href="/admin/shoes"
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                    ← Kembali
                </Link>
            }
        >
            <Head title={`${isEditing ? 'Edit Sepatu' : 'Tambah Sepatu'} — Admin STRIDE`} />

            <form
                onSubmit={handleSubmit}
                className="mx-auto max-w-4xl space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8"
            >
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">Nama Sepatu</label>
                        <input
                            type="text"
                            required
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">
                            Slug URL (kosongkan untuk otomatis)
                        </label>
                        <input
                            type="text"
                            value={data.slug}
                            onChange={(event) => setData('slug', event.target.value)}
                            placeholder="aerostride-carbon-pro"
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.slug && <p className="mt-1 text-xs text-rose-600">{errors.slug}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">Kategori</label>
                        <select
                            value={data.category_id}
                            onChange={(event) => setData('category_id', Number.parseInt(event.target.value, 10))}
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        >
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                        {errors.category_id && <p className="mt-1 text-xs text-rose-600">{errors.category_id}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">Brand</label>
                        <input
                            type="text"
                            required
                            value={data.brand}
                            onChange={(event) => setData('brand', event.target.value)}
                            placeholder="AeroRun"
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.brand && <p className="mt-1 text-xs text-rose-600">{errors.brand}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">SKU</label>
                        <input
                            type="text"
                            required
                            value={data.sku}
                            onChange={(event) => setData('sku', event.target.value)}
                            placeholder="AR-CP-001"
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm uppercase outline-none focus:border-zinc-900"
                        />
                        {errors.sku && <p className="mt-1 text-xs text-rose-600">{errors.sku}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">Warna</label>
                        <input
                            type="text"
                            required
                            value={data.color}
                            onChange={(event) => setData('color', event.target.value)}
                            placeholder="Solar Crimson / Chalk"
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.color && <p className="mt-1 text-xs text-rose-600">{errors.color}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">Harga (IDR)</label>
                        <input
                            type="number"
                            min={1}
                            step="1"
                            required
                            value={data.price}
                            onChange={(event) => setData('price', event.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.price && <p className="mt-1 text-xs text-rose-600">{errors.price}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">
                            Harga Coret / Sebelum Diskon (Opsional)
                        </label>
                        <input
                            type="number"
                            min={1}
                            step="1"
                            value={data.compare_at_price}
                            onChange={(event) => setData('compare_at_price', event.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.compare_at_price && (
                            <p className="mt-1 text-xs text-rose-600">{errors.compare_at_price}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">Stok (Pasang)</label>
                        <input
                            type="number"
                            min={0}
                            required
                            value={data.stock}
                            onChange={(event) => setData('stock', Number.parseInt(event.target.value, 10) || 0)}
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.stock && <p className="mt-1 text-xs text-rose-600">{errors.stock}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-zinc-700">
                            Daftar Ukuran EU (pisahkan dengan koma)
                        </label>
                        <input
                            type="text"
                            required
                            value={data.sizes}
                            onChange={(event) => setData('sizes', event.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.sizes && <p className="mt-1 text-xs text-rose-600">{errors.sizes}</p>}
                    </div>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                    <p className="text-xs font-semibold text-zinc-800">Gambar Sepatu</p>
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs text-zinc-600">
                                Unggah Foto Baru (JPG/PNG/WebP, maks 4MB)
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(event) => setData('image', event.target.files?.[0] ?? null)}
                                className="mt-1.5 block w-full text-xs text-zinc-700 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 py-1.5 file:text-xs file:font-semibold file:text-white"
                            />
                            {errors.image && <p className="mt-1 text-xs text-rose-600">{errors.image}</p>}
                        </div>

                        <div>
                            <label className="block text-xs text-zinc-600">
                                Atau gunakan URL Gambar / Ilustrasi Bawaan
                            </label>
                            <input
                                type="text"
                                value={data.image_url}
                                onChange={(event) => setData('image_url', event.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs outline-none focus:border-zinc-900"
                            />
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {PRESET_IMAGES.map((preset) => (
                                    <button
                                        key={preset.url}
                                        type="button"
                                        onClick={() => setData('image_url', preset.url)}
                                        className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100"
                                    >
                                        {preset.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-zinc-700">Deskripsi Produk</label>
                    <textarea
                        rows={4}
                        required
                        value={data.description}
                        onChange={(event) => setData('description', event.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                    />
                    {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
                </div>

                <div className="flex flex-wrap gap-6">
                    <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                        <input
                            type="checkbox"
                            checked={data.is_published}
                            onChange={(event) => setData('is_published', event.target.checked)}
                            className="size-4 rounded border-zinc-300 text-zinc-900"
                        />
                        <span>Publikasikan di toko</span>
                    </label>

                    <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                        <input
                            type="checkbox"
                            checked={data.is_featured}
                            onChange={(event) => setData('is_featured', event.target.checked)}
                            className="size-4 rounded border-zinc-300 text-orange-600"
                        />
                        <span>Tampilkan di bagian Unggulan</span>
                    </label>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-zinc-100 pt-5">
                    <Link
                        href="/admin/shoes"
                        className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-orange-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Simpan Sepatu'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
