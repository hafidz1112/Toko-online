import { Head, router, useForm } from '@inertiajs/react';

import AdminLayout from '../../../layouts/AdminLayout';
import type { StoreContent } from '../../../types/store';

const SECTION_LABELS: Record<string, string> = {
    promo_bar: 'Bar Promo Atas (Announcement)',
    hero: 'Banner Utama (Hero)',
    featured_banner: 'Header Produk Unggulan',
    brand_story: 'Seksyen Cerita Brand',
};

function ContentCard({ content }: { content: StoreContent }) {
    const { data, setData, put, processing, errors } = useForm({
        badge: content.badge ?? '',
        title: content.title,
        subtitle: content.subtitle ?? '',
        cta_label: content.cta_label ?? '',
        cta_href: content.cta_href ?? '',
        image: null as File | null,
        image_url: content.image_url ?? '',
        is_active: content.is_active,
        sort_order: content.sort_order,
    });

    function handleSave(event: React.FormEvent) {
        event.preventDefault();
        put(`/admin/contents/${content.id}`);
    }

    function handleDelete() {
        if (!window.confirm(`Hapus blok konten "${content.section_key}"?`)) {
            return;
        }
        router.delete(`/admin/contents/${content.id}`);
    }

    return (
        <form onSubmit={handleSave} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
                <div>
                    <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {content.section_key}
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-zinc-900">
                        {SECTION_LABELS[content.section_key] ?? `Blok Kustom: ${content.section_key}`}
                    </h3>
                </div>

                <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(event) => setData('is_active', event.target.checked)}
                            className="size-4 rounded border-zinc-300 text-orange-600"
                        />
                        <span>Aktif di Etalase</span>
                    </label>
                    <button
                        type="button"
                        onClick={handleDelete}
                        className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                        Hapus
                    </button>
                </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-xs font-semibold text-zinc-700">Badge / Label Atas</label>
                    <input
                        type="text"
                        value={data.badge}
                        onChange={(event) => setData('badge', event.target.value)}
                        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-zinc-700">Urutan Tampil</label>
                    <input
                        type="number"
                        min={0}
                        value={data.sort_order}
                        onChange={(event) => setData('sort_order', Number.parseInt(event.target.value, 10) || 0)}
                        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-zinc-700">Judul Utama</label>
                    <input
                        type="text"
                        required
                        value={data.title}
                        onChange={(event) => setData('title', event.target.value)}
                        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                    />
                    {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-zinc-700">Subjudul / Deskripsi</label>
                    <textarea
                        rows={2}
                        value={data.subtitle}
                        onChange={(event) => setData('subtitle', event.target.value)}
                        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-zinc-700">Teks Tombol CTA</label>
                    <input
                        type="text"
                        value={data.cta_label}
                        onChange={(event) => setData('cta_label', event.target.value)}
                        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-zinc-700">Link Tombol CTA</label>
                    <input
                        type="text"
                        value={data.cta_href}
                        onChange={(event) => setData('cta_href', event.target.value)}
                        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-zinc-700">URL Gambar Banner (Opsional)</label>
                    <input
                        type="text"
                        value={data.image_url}
                        onChange={(event) => setData('image_url', event.target.value)}
                        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-zinc-700">Atau Unggah Gambar Baru</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => setData('image', event.target.files?.[0] ?? null)}
                        className="mt-1 block w-full text-xs text-zinc-700 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 py-1.5 file:text-xs file:font-semibold file:text-white"
                    />
                </div>
            </div>

            <div className="mt-5 flex justify-end">
                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-xl bg-zinc-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
                >
                    {processing ? 'Menyimpan...' : 'Simpan Konten'}
                </button>
            </div>
        </form>
    );
}

export default function Index({ contents }: { contents: StoreContent[] }) {
    const newBlock = useForm({
        section_key: '',
        badge: '',
        title: '',
        subtitle: '',
        cta_label: '',
        cta_href: '/#katalog',
        image: null as File | null,
        image_url: '',
        is_active: true,
        sort_order: contents.length + 1,
    });

    function createBlock(event: React.FormEvent) {
        event.preventDefault();
        newBlock.post('/admin/contents', {
            onSuccess: () => newBlock.reset(),
        });
    }

    return (
        <AdminLayout
            title="Manajemen Konten Etalase (CMS)"
            subtitle="Sunting banner hero, bar promo, teks pilihan editor, dan tambah blok kampanye baru secara langsung."
        >
            <Head title="Konten Etalase — Admin STRIDE" />

            <div className="grid gap-8 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                    {contents.map((content) => (
                        <ContentCard key={content.id} content={content} />
                    ))}
                </div>

                <div className="lg:col-span-4">
                    <form
                        onSubmit={createBlock}
                        className="sticky top-6 space-y-4 rounded-2xl border border-zinc-200 bg-white p-6"
                    >
                        <div>
                            <h2 className="text-base font-bold text-zinc-900">Tambah Blok Konten Baru</h2>
                            <p className="mt-0.5 text-xs text-zinc-500">
                                Blok aktif otomatis tampil di halaman utama toko.
                            </p>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-zinc-700">
                                Key Seksi (unik, huruf kecil & strip)
                            </label>
                            <input
                                type="text"
                                required
                                value={newBlock.data.section_key}
                                onChange={(event) => newBlock.setData('section_key', event.target.value)}
                                placeholder="flash-sale-weekend"
                                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                            />
                            {newBlock.errors.section_key && (
                                <p className="mt-1 text-xs text-rose-600">{newBlock.errors.section_key}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-zinc-700">Badge</label>
                            <input
                                type="text"
                                value={newBlock.data.badge}
                                onChange={(event) => newBlock.setData('badge', event.target.value)}
                                placeholder="Promo Akhir Pekan"
                                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-zinc-700">Judul</label>
                            <input
                                type="text"
                                required
                                value={newBlock.data.title}
                                onChange={(event) => newBlock.setData('title', event.target.value)}
                                placeholder="Diskon Spesial Koleksi Trail"
                                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                            />
                            {newBlock.errors.title && (
                                <p className="mt-1 text-xs text-rose-600">{newBlock.errors.title}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-zinc-700">Subjudul</label>
                            <textarea
                                rows={2}
                                value={newBlock.data.subtitle}
                                onChange={(event) => newBlock.setData('subtitle', event.target.value)}
                                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-zinc-700">Teks Tombol</label>
                                <input
                                    type="text"
                                    value={newBlock.data.cta_label}
                                    onChange={(event) => newBlock.setData('cta_label', event.target.value)}
                                    placeholder="Belanja"
                                    className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-zinc-700">URL Tujuan</label>
                                <input
                                    type="text"
                                    value={newBlock.data.cta_href}
                                    onChange={(event) => newBlock.setData('cta_href', event.target.value)}
                                    className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={newBlock.processing}
                            className="w-full rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
                        >
                            {newBlock.processing ? 'Menambahkan...' : '+ Tambah Blok Konten'}
                        </button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
