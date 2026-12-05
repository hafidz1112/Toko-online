import { Head, Link } from '@inertiajs/react';

import { ArrowRightIcon } from '../../components/Icons';
import StoreLayout from '../../layouts/StoreLayout';
import { formatDateTime, formatRupiah, ORDER_STATUS_META } from '../../lib/format';
import type { Order } from '../../types/store';

export default function OrderSuccess({ order }: { order: Order }) {
    const badge = ORDER_STATUS_META[order.status];

    return (
        <StoreLayout>
            <Head title={`Pesanan ${order.order_number} — STRIDE.`} />
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <div className="rounded-2xl border border-black/8 bg-white p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/8 pb-6">
                        <div>
                            <p className="text-[11px] font-bold tracking-[0.2em] text-emerald-700 uppercase">
                                Pesanan Diterima
                            </p>
                            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#141414]">
                                #{order.order_number}
                            </h1>
                            <p className="mt-1 text-xs text-[#6E6C65]">
                                Dibuat pada {formatDateTime(order.created_at)}
                            </p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${badge.className}`}>
                            {badge.label}
                        </span>
                    </div>

                    <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                            <p className="text-xs font-bold text-[#6E6C65]">Penerima</p>
                            <p className="mt-1 font-bold text-[#141414]">{order.customer_name}</p>
                            <p className="text-xs text-[#52514D]">{order.customer_email}</p>
                            <p className="text-xs text-[#52514D]">{order.customer_phone}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-[#6E6C65]">Alamat Pengiriman</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#52514D]">{order.shipping_address}</p>
                        </div>
                    </div>

                    <div className="mt-6 border-t border-black/8 pt-6">
                        <h2 className="text-xs font-bold tracking-wider text-[#141414] uppercase">Item Pesanan</h2>
                        <div className="mt-3 divide-y divide-black/8">
                            {(order.items ?? []).map((item) => (
                                <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                                    <div>
                                        <p className="font-bold text-[#141414]">{item.shoe_name}</p>
                                        <p className="text-xs text-[#6E6C65]">
                                            {item.shoe_brand} · EU {item.size} × {item.quantity}
                                        </p>
                                    </div>
                                    <span className="font-bold text-[#141414]">{formatRupiah(item.subtotal)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-black/12 pt-4">
                            <span className="text-sm font-medium text-[#6E6C65]">Total Pembayaran</span>
                            <span className="text-xl font-bold text-[#141414]">{formatRupiah(order.total_amount)}</span>
                        </div>
                    </div>

                    {order.has_payment_proof && (
                        <div className="mt-6 rounded-xl border border-black/8 bg-[#F6F5F2] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="text-xs font-bold tracking-wider text-[#141414] uppercase">
                                        Bukti Pembayaran {order.payment_method.toUpperCase()}
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#6E6C65]">
                                        Bukti pembayaran sudah diterima dan sedang menunggu verifikasi admin.
                                    </p>
                                </div>
                                <a
                                    href={`/orders/${order.order_number}/payment-proof`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs font-bold text-[#FF4D1C] hover:underline"
                                >
                                    Lihat Ukuran Penuh →
                                </a>
                            </div>
                            <a
                                href={`/orders/${order.order_number}/payment-proof`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 block w-fit overflow-hidden rounded-lg border border-black/10 bg-white"
                            >
                                <img
                                    src={`/orders/${order.order_number}/payment-proof`}
                                    alt={`Bukti pembayaran ${order.order_number}`}
                                    className="max-h-48 w-auto object-contain"
                                />
                            </a>
                        </div>
                    )}

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-lg bg-[#141414] px-6 py-2.5 text-xs font-semibold text-white hover:bg-black/85"
                        >
                            <span>Kembali Belanja</span>
                            <ArrowRightIcon className="size-3.5" />
                        </Link>
                    </div>
                </div>
            </div>
        </StoreLayout>
    );
}
