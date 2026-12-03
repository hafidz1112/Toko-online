import { Head, Link } from '@inertiajs/react';

import AdminLayout from '../../layouts/AdminLayout';
import { formatDateTime, formatRupiah, ORDER_STATUS_META } from '../../lib/format';
import type { Order, Shoe } from '../../types/store';

interface DashboardStats {
    total_revenue: string;
    total_orders: number;
    pending_orders: number;
    total_shoes: number;
    published_shoes: number;
    low_stock_shoes: number;
    total_categories: number;
    active_contents: number;
}

interface Props {
    stats: DashboardStats;
    recentOrders: Order[];
    lowStockShoes: Shoe[];
}

export default function Dashboard({ stats, recentOrders, lowStockShoes }: Props) {
    const cards = [
        {
            label: 'Total Pendapatan',
            value: formatRupiah(stats.total_revenue),
            hint: `${stats.total_orders} pesanan tercatat`,
            href: '/admin/orders',
        },
        {
            label: 'Pesanan Menunggu',
            value: String(stats.pending_orders),
            hint: 'Perlu konfirmasi pembayaran',
            href: '/admin/orders?status=pending',
        },
        {
            label: 'Sepatu Aktif',
            value: `${stats.published_shoes} / ${stats.total_shoes}`,
            hint: `${stats.total_categories} kategori produk`,
            href: '/admin/shoes',
        },
        {
            label: 'Konten Etalase Aktif',
            value: String(stats.active_contents),
            hint: 'Banner hero, promo & cerita brand',
            href: '/admin/contents',
        },
    ];

    return (
        <AdminLayout
            title="Ringkasan Toko"
            subtitle="Pantau performa penjualan, stok sepatu, dan kelola konten etalase dari satu tempat."
            actions={
                <>
                    <Link
                        href="/admin/contents"
                        className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                        Kelola Konten
                    </Link>
                    <Link
                        href="/admin/shoes/create"
                        className="rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-500"
                    >
                        + Tambah Sepatu
                    </Link>
                </>
            }
        >
            <Head title="Dashboard Admin — STRIDE" />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                    <Link
                        key={card.label}
                        href={card.href}
                        className="rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-300 hover:shadow-xs"
                    >
                        <p className="text-xs font-semibold text-zinc-500">{card.label}</p>
                        <p className="mt-2 text-2xl font-bold tracking-tight text-zinc-900">{card.value}</p>
                        <p className="mt-1 text-xs text-zinc-500">{card.hint}</p>
                    </Link>
                ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-12">
                <section className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-7">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-zinc-900">Pesanan Terbaru</h2>
                        <Link href="/admin/orders" className="text-xs font-semibold text-orange-600 hover:underline">
                            Semua Pesanan →
                        </Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <p className="mt-6 text-sm text-zinc-500">Belum ada pesanan masuk.</p>
                    ) : (
                        <div className="mt-4 divide-y divide-zinc-100">
                            {recentOrders.map((order) => {
                                const badge = ORDER_STATUS_META[order.status];
                                return (
                                    <div
                                        key={order.id}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                    >
                                        <div>
                                            <Link
                                                href={`/admin/orders/${order.id}`}
                                                className="text-sm font-bold text-zinc-900 hover:text-orange-600"
                                            >
                                                #{order.order_number}
                                            </Link>
                                            <p className="text-xs text-zinc-500">
                                                {order.customer_name} · {formatDateTime(order.created_at)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${badge.className}`}
                                            >
                                                {badge.label}
                                            </span>
                                            <span className="text-sm font-bold text-zinc-900">
                                                {formatRupiah(order.total_amount)}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                <section className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-zinc-900">Stok Menipis ({stats.low_stock_shoes})</h2>
                        <Link
                            href="/admin/shoes?status=low_stock"
                            className="text-xs font-semibold text-orange-600 hover:underline"
                        >
                            Lihat Semua →
                        </Link>
                    </div>

                    {lowStockShoes.length === 0 ? (
                        <p className="mt-6 text-sm text-zinc-500">Semua stok sepatu dalam kondisi aman.</p>
                    ) : (
                        <div className="mt-4 divide-y divide-zinc-100">
                            {lowStockShoes.map((shoe) => (
                                <div key={shoe.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <Link
                                            href={`/admin/shoes/${shoe.id}/edit`}
                                            className="block truncate text-sm font-semibold text-zinc-900 hover:text-orange-600"
                                        >
                                            {shoe.name}
                                        </Link>
                                        <p className="text-xs text-zinc-500">
                                            {shoe.brand} · SKU {shoe.sku}
                                        </p>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                            shoe.stock <= 0
                                                ? 'bg-rose-100 text-rose-700'
                                                : 'bg-amber-100 text-amber-800'
                                        }`}
                                    >
                                        {shoe.stock} psg
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
