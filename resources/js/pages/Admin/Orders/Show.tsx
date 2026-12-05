import { Head, Link, useForm } from '@inertiajs/react';

import AdminLayout from '../../../layouts/AdminLayout';
import { formatDateTime, formatRupiah, ORDER_STATUS_META } from '../../../lib/format';
import type { Order, OrderStatus } from '../../../types/store';

export default function Show({ order }: { order: Order }) {
    const badge = ORDER_STATUS_META[order.status];
    const { data, setData, patch, processing } = useForm({
        status: order.status,
    });

    function handleUpdateStatus(event: React.FormEvent) {
        event.preventDefault();
        patch(`/admin/orders/${order.id}`);
    }

    return (
        <AdminLayout
            title={`Pesanan #${order.order_number}`}
            subtitle={`Dibuat pada ${formatDateTime(order.created_at)}`}
            actions={
                <Link
                    href="/admin/orders"
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                    ← Semua Pesanan
                </Link>
            }
        >
            <Head title={`Pesanan #${order.order_number} — Admin STRIDE`} />

            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                            <h2 className="text-base font-bold text-zinc-900">Daftar Sepatu Dipesan</h2>
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${badge.className}`}>
                                {badge.label}
                            </span>
                        </div>

                        <div className="mt-4 divide-y divide-zinc-100">
                            {(order.items ?? []).map((item) => (
                                <div key={item.id} className="flex items-center justify-between py-3.5 text-sm">
                                    <div>
                                        <p className="font-bold text-zinc-900">{item.shoe_name}</p>
                                        <p className="text-xs text-zinc-500">
                                            {item.shoe_brand} · Ukuran EU {item.size} · {formatRupiah(item.unit_price)}{' '}
                                            × {item.quantity}
                                        </p>
                                    </div>
                                    <span className="font-bold text-zinc-900">{formatRupiah(item.subtotal)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-4">
                            <span className="text-sm font-semibold text-zinc-600">Total Pembayaran</span>
                            <span className="text-xl font-bold text-zinc-900">{formatRupiah(order.total_amount)}</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-6 lg:col-span-4">
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                        <h2 className="text-base font-bold text-zinc-900">Info Pelanggan</h2>
                        <div className="mt-4 space-y-2 text-xs text-zinc-600">
                            <p className="text-sm font-bold text-zinc-900">{order.customer_name}</p>
                            <p>{order.customer_email}</p>
                            <p>{order.customer_phone}</p>
                            <div className="border-t border-zinc-100 pt-3">
                                <p className="font-semibold text-zinc-800">Alamat Pengiriman:</p>
                                <p className="mt-1 leading-relaxed">{order.shipping_address}</p>
                            </div>
                            {order.notes && (
                                <div className="border-t border-zinc-100 pt-3">
                                    <p className="font-semibold text-zinc-800">Catatan:</p>
                                    <p className="mt-1">{order.notes}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-base font-bold text-zinc-900">Bukti Pembayaran QRIS</h2>
                            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-700 uppercase">
                                {order.payment_method}
                            </span>
                        </div>
                        {order.has_payment_proof ? (
                            <div className="mt-3 space-y-3">
                                <a
                                    href={`/orders/${order.order_number}/payment-proof`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50"
                                >
                                    <img
                                        src={`/orders/${order.order_number}/payment-proof`}
                                        alt={`Bukti pembayaran ${order.order_number}`}
                                        className="max-h-64 w-full object-contain"
                                    />
                                </a>
                                <a
                                    href={`/orders/${order.order_number}/payment-proof`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-block text-xs font-semibold text-[#FF4D1C] hover:underline"
                                >
                                    Buka gambar ukuran penuh →
                                </a>
                            </div>
                        ) : (
                            <p className="mt-3 text-xs text-zinc-500">
                                Belum ada bukti pembayaran yang tersimpan untuk pesanan ini.
                            </p>
                        )}
                    </div>

                    <form onSubmit={handleUpdateStatus} className="rounded-2xl border border-zinc-200 bg-white p-6">
                        <h2 className="text-base font-bold text-zinc-900">Perbarui Status</h2>
                        <select
                            value={data.status}
                            onChange={(event) => setData('status', event.target.value as OrderStatus)}
                            className="mt-3 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
                        >
                            <option value="pending">Menunggu Pembayaran</option>
                            <option value="paid">Dibayar</option>
                            <option value="shipped">Dikirim</option>
                            <option value="completed">Selesai</option>
                            <option value="cancelled">Dibatalkan (kembalikan stok)</option>
                        </select>
                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-4 w-full rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
                        >
                            {processing ? 'Memperbarui...' : 'Simpan Status'}
                        </button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
