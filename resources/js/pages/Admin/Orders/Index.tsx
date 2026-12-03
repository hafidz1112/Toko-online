import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import Pagination from '../../../components/Pagination';
import AdminLayout from '../../../layouts/AdminLayout';
import { formatDateTime, formatRupiah, ORDER_STATUS_META } from '../../../lib/format';
import type { Order, OrderStatus, Paginator } from '../../../types/store';

interface Props {
    orders: Paginator<Order>;
    filters: {
        search?: string | null;
        status?: string | null;
    };
}

export default function Index({ orders, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    function applyFilter(next: { search?: string | null; status?: string | null }) {
        const query: Record<string, string> = {};
        const nextSearch = next.search !== undefined ? next.search : (filters.search ?? '');
        const nextStatus = next.status !== undefined ? next.status : (filters.status ?? '');

        if (nextSearch) query.search = nextSearch;
        if (nextStatus && nextStatus !== 'all') query.status = nextStatus;

        router.get('/admin/orders', query, { preserveState: true });
    }

    function updateStatus(orderId: number, status: OrderStatus) {
        router.patch(`/admin/orders/${orderId}`, { status }, { preserveScroll: true });
    }

    return (
        <AdminLayout title="Manajemen Pesanan" subtitle="Pantau transaksi pelanggan dan perbarui status pengiriman.">
            <Head title="Pesanan — Admin STRIDE" />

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
                            placeholder="Cari nomor pesanan, nama, atau email..."
                            className="w-full min-w-52 rounded-xl border border-zinc-300 px-3.5 py-2 text-xs outline-none focus:border-zinc-900"
                        />
                        <button
                            type="submit"
                            className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white"
                        >
                            Cari
                        </button>
                    </form>

                    <select
                        value={filters.status ?? 'all'}
                        onChange={(event) => applyFilter({ status: event.target.value })}
                        className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700"
                    >
                        <option value="all">Semua Status</option>
                        <option value="pending">Menunggu Pembayaran</option>
                        <option value="paid">Dibayar</option>
                        <option value="shipped">Dikirim</option>
                        <option value="completed">Selesai</option>
                        <option value="cancelled">Dibatalkan</option>
                    </select>
                </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-zinc-200 text-left text-xs">
                        <thead className="bg-zinc-50 font-semibold text-zinc-600 uppercase">
                            <tr>
                                <th className="px-4 py-3.5">Pesanan</th>
                                <th className="px-4 py-3.5">Pelanggan</th>
                                <th className="px-4 py-3.5">Item</th>
                                <th className="px-4 py-3.5">Total</th>
                                <th className="px-4 py-3.5">Status</th>
                                <th className="px-4 py-3.5 text-right">Detail</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {orders.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-zinc-500">
                                        Belum ada pesanan ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                orders.data.map((order) => {
                                    const badge = ORDER_STATUS_META[order.status];
                                    return (
                                        <tr key={order.id} className="hover:bg-zinc-50/70">
                                            <td className="px-4 py-3.5">
                                                <Link
                                                    href={`/admin/orders/${order.id}`}
                                                    className="text-sm font-bold text-zinc-900 hover:text-orange-600"
                                                >
                                                    #{order.order_number}
                                                </Link>
                                                <p className="text-zinc-500">{formatDateTime(order.created_at)}</p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="font-semibold text-zinc-900">{order.customer_name}</p>
                                                <p className="text-zinc-500">{order.customer_email}</p>
                                            </td>
                                            <td className="px-4 py-3.5 text-zinc-700">
                                                {(order.items ?? []).reduce((sum, i) => sum + i.quantity, 0)} psg
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-zinc-900">
                                                {formatRupiah(order.total_amount)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 font-semibold ring-1 ${badge.className}`}
                                                    >
                                                        {badge.label}
                                                    </span>
                                                    <select
                                                        aria-label={`Status pesanan ${order.order_number}`}
                                                        value={order.status}
                                                        onChange={(event) =>
                                                            updateStatus(order.id, event.target.value as OrderStatus)
                                                        }
                                                        className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px]"
                                                    >
                                                        <option value="pending">Pending</option>
                                                        <option value="paid">Dibayar</option>
                                                        <option value="shipped">Dikirim</option>
                                                        <option value="completed">Selesai</option>
                                                        <option value="cancelled">Batalkan</option>
                                                    </select>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <Link
                                                    href={`/admin/orders/${order.id}`}
                                                    className="rounded-lg border border-zinc-200 px-3 py-1.5 font-semibold text-zinc-700 hover:bg-zinc-100"
                                                >
                                                    Rincian
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination links={orders.links} />
            </div>
        </AdminLayout>
    );
}
