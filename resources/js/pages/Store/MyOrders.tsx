import { Head, Link } from '@inertiajs/react';

import { ArrowRightIcon } from '../../components/Icons';
import StoreLayout from '../../layouts/StoreLayout';
import { formatDateTime, formatRupiah, ORDER_STATUS_META } from '../../lib/format';
import type { Order } from '../../types/store';

export default function MyOrders({ orders }: { orders: Order[] }) {
    return (
        <StoreLayout>
            <Head title="Pesanan Saya — STRIDE." />
            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="border-b border-black/8 pb-4">
                    <h1 className="font-display text-3xl font-extrabold text-[#141414] uppercase sm:text-4xl">
                        RIWAYAT PESANAN SAYA
                    </h1>
                </div>

                {orders.length === 0 ? (
                    <div className="mt-8 rounded-3xl border border-dashed border-black/15 bg-white p-12 text-center">
                        <p className="text-sm font-bold text-[#141414]">Belum ada pesanan.</p>
                        <Link
                            href="/"
                            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#141414] px-5 py-2.5 text-xs font-semibold text-white hover:bg-black/85"
                        >
                            <span>Jelajahi Sepatu</span>
                            <ArrowRightIcon className="size-3.5" />
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 space-y-4">
                        {orders.map((order) => {
                            const status = ORDER_STATUS_META[order.status];
                            return (
                                <div key={order.id} className="rounded-2xl border border-black/8 bg-white p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <Link
                                                href={`/orders/${order.order_number}`}
                                                className="text-base font-bold text-[#141414] hover:underline"
                                            >
                                                #{order.order_number}
                                            </Link>
                                            <p className="text-xs text-[#6E6C65]">{formatDateTime(order.created_at)}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${status.className}`}
                                            >
                                                {status.label}
                                            </span>
                                            <span className="text-sm font-bold text-[#141414]">
                                                {formatRupiah(order.total_amount)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </StoreLayout>
    );
}
