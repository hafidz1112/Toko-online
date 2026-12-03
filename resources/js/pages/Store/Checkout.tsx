import { Form, Head, Link, usePage } from '@inertiajs/react';

import { ArrowRightIcon } from '../../components/Icons';
import StoreLayout from '../../layouts/StoreLayout';
import { formatRupiah } from '../../lib/format';
import type { CartItemView, SharedProps } from '../../types/store';

interface Props {
    items: CartItemView[];
    total: string;
}

export default function Checkout({ items, total }: Props) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth?.user;

    return (
        <StoreLayout>
            <Head title="Checkout Pesanan — STRIDE." />
            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-end justify-between border-b border-black/8 pb-4">
                    <h1 className="font-display text-3xl font-extrabold text-[#141414] uppercase sm:text-4xl">
                        CHECKOUT PENGIRIMAN
                    </h1>
                    <Link href="/cart" className="text-xs font-semibold text-[#52514D] hover:text-[#141414]">
                        ← Kembali ke Keranjang
                    </Link>
                </div>

                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <div className="rounded-3xl border border-black/8 bg-white p-6 sm:p-8">
                            <Form action="/checkout" method="post" className="space-y-4">
                                {({ errors, processing }) => (
                                    <>
                                        <div>
                                            <label
                                                htmlFor="customer_name"
                                                className="block text-xs font-bold text-[#141414]"
                                            >
                                                Nama Penerima
                                            </label>
                                            <input
                                                id="customer_name"
                                                name="customer_name"
                                                type="text"
                                                required
                                                defaultValue={user?.name ?? ''}
                                                className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                            />
                                            {errors.customer_name && (
                                                <p className="mt-1 text-xs font-medium text-rose-600">
                                                    {errors.customer_name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label
                                                    htmlFor="customer_email"
                                                    className="block text-xs font-bold text-[#141414]"
                                                >
                                                    Email
                                                </label>
                                                <input
                                                    id="customer_email"
                                                    name="customer_email"
                                                    type="email"
                                                    required
                                                    defaultValue={user?.email ?? ''}
                                                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                                />
                                                {errors.customer_email && (
                                                    <p className="mt-1 text-xs font-medium text-rose-600">
                                                        {errors.customer_email}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="customer_phone"
                                                    className="block text-xs font-bold text-[#141414]"
                                                >
                                                    Nomor WhatsApp / Telepon
                                                </label>
                                                <input
                                                    id="customer_phone"
                                                    name="customer_phone"
                                                    type="text"
                                                    required
                                                    placeholder="081234567890"
                                                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                                />
                                                {errors.customer_phone && (
                                                    <p className="mt-1 text-xs font-medium text-rose-600">
                                                        {errors.customer_phone}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="shipping_address"
                                                className="block text-xs font-bold text-[#141414]"
                                            >
                                                Alamat Pengiriman Lengkap
                                            </label>
                                            <textarea
                                                id="shipping_address"
                                                name="shipping_address"
                                                rows={3}
                                                required
                                                placeholder="Jalan, nomor rumah, kecamatan, kota, kode pos"
                                                className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                            />
                                            {errors.shipping_address && (
                                                <p className="mt-1 text-xs font-medium text-rose-600">
                                                    {errors.shipping_address}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="notes" className="block text-xs font-bold text-[#141414]">
                                                Catatan (Opsional)
                                            </label>
                                            <input
                                                id="notes"
                                                name="notes"
                                                type="text"
                                                placeholder="Misal: kirim dengan double box"
                                                className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#141414] px-5 py-3.5 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-black/85 disabled:opacity-60"
                                        >
                                            <span>{processing ? 'Membuat Pesanan...' : 'Buat Pesanan Sekarang'}</span>
                                            {!processing && <ArrowRightIcon className="size-3.5" />}
                                        </button>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="rounded-3xl border border-black/8 bg-white p-6">
                            <h2 className="font-display text-xl font-extrabold text-[#141414] uppercase">
                                Ringkasan Pesanan
                            </h2>
                            <div className="mt-4 divide-y divide-black/8">
                                {items.map((item) => (
                                    <div
                                        key={`${item.shoe.id}-${item.size}`}
                                        className="flex items-center justify-between gap-3 py-3 text-sm"
                                    >
                                        <div>
                                            <p className="font-bold text-[#141414]">{item.shoe.name}</p>
                                            <p className="text-xs text-[#6E6C65]">
                                                EU {item.size} × {item.quantity}
                                            </p>
                                        </div>
                                        <span className="font-bold text-[#141414]">{formatRupiah(item.subtotal)}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-black/12 pt-4">
                                <span className="text-sm font-medium text-[#6E6C65]">Total</span>
                                <span className="text-xl font-bold text-[#141414]">{formatRupiah(total)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </StoreLayout>
    );
}
