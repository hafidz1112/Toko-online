import { Head, Link, router } from '@inertiajs/react';

import { ArrowRightIcon, TrashIcon } from '../../components/Icons';
import StoreLayout from '../../layouts/StoreLayout';
import { formatRupiah } from '../../lib/format';
import type { CartItemView } from '../../types/store';

interface Props {
    items: CartItemView[];
    total: string;
}

export default function Cart({ items, total }: Props) {
    function updateQuantity(shoeId: number, size: string, nextQty: number) {
        if (nextQty < 1) return;
        router.patch(`/cart/${shoeId}`, { size, quantity: nextQty }, { preserveScroll: true });
    }

    function removeItem(shoeId: number, size: string) {
        router.delete(`/cart/${shoeId}/${encodeURIComponent(size)}`, { preserveScroll: true });
    }

    return (
        <StoreLayout>
            <Head title="Keranjang Belanja — STRIDE." />
            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between gap-4 border-b border-black/8 pb-4">
                    <h1 className="font-display text-3xl font-extrabold text-[#141414] uppercase sm:text-4xl">
                        KERANJANG BELANJA
                    </h1>
                    <Link href="/#katalog" className="text-xs font-semibold text-[#52514D] hover:text-[#141414]">
                        ← Lanjut Belanja
                    </Link>
                </div>

                {items.length === 0 ? (
                    <div className="mt-8 rounded-3xl border border-dashed border-black/15 bg-white p-12 text-center">
                        <p className="text-base font-bold text-[#141414]">Keranjang belanja Anda masih kosong.</p>
                        <p className="mt-1 text-xs text-[#6E6C65]">
                            Pilih sepatu favorit Anda dari katalog untuk mulai berbelanja.
                        </p>
                        <Link
                            href="/"
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#141414] px-6 py-2.5 text-xs font-semibold text-white hover:bg-black/85"
                        >
                            <span>Lihat Katalog Sepatu</span>
                            <ArrowRightIcon className="size-3.5" />
                        </Link>
                    </div>
                ) : (
                    <div className="mt-8 grid gap-8 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-8">
                            {items.map((item) => (
                                <div
                                    key={`${item.shoe.id}-${item.size}`}
                                    className="flex flex-col gap-4 rounded-2xl border border-black/8 bg-white p-4 sm:flex-row sm:items-center"
                                >
                                    <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-[#ECEAE4] p-2">
                                        <img
                                            src={item.shoe.image_url || '/images/shoes/hero-runner.svg'}
                                            alt={item.shoe.name}
                                            className="size-full object-contain"
                                        />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-[11px] font-bold tracking-wider text-[#7D7B74] uppercase">
                                            {item.shoe.brand}
                                        </p>
                                        <Link
                                            href={`/shoes/${item.shoe.slug}`}
                                            className="text-sm font-bold text-[#141414] hover:underline"
                                        >
                                            {item.shoe.name}
                                        </Link>
                                        <p className="mt-0.5 text-xs text-[#6E6C65]">
                                            Ukuran: EU {item.size} · {formatRupiah(item.shoe.price)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="inline-flex items-center rounded-xl border border-black/12 bg-[#F6F5F2]">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateQuantity(item.shoe.id, item.size, item.quantity - 1)
                                                }
                                                className="px-3 py-1.5 text-sm font-semibold text-[#141414] hover:bg-black/5"
                                            >
                                                -
                                            </button>
                                            <span className="px-3 text-xs font-bold">{item.quantity}</span>
                                            <button
                                                type="button"
                                                disabled={item.quantity >= item.shoe.stock}
                                                onClick={() =>
                                                    updateQuantity(item.shoe.id, item.size, item.quantity + 1)
                                                }
                                                className="px-3 py-1.5 text-sm font-semibold text-[#141414] hover:bg-black/5 disabled:opacity-40"
                                            >
                                                +
                                            </button>
                                        </div>

                                        <div className="w-28 text-right text-sm font-bold text-[#141414]">
                                            {formatRupiah(item.subtotal)}
                                        </div>

                                        <button
                                            type="button"
                                            aria-label="Hapus item"
                                            onClick={() => removeItem(item.shoe.id, item.size)}
                                            className="rounded-lg p-2 text-[#8C8A82] transition hover:bg-rose-50 hover:text-rose-600"
                                        >
                                            <TrashIcon className="size-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="lg:col-span-4">
                            <div className="rounded-3xl border border-black/8 bg-white p-6">
                                <h2 className="font-display text-xl font-extrabold text-[#141414] uppercase">
                                    Ringkasan Belanja
                                </h2>
                                <div className="mt-4 flex items-center justify-between border-t border-black/8 pt-4 text-sm">
                                    <span className="text-[#6E6C65]">Total Pembayaran</span>
                                    <span className="text-lg font-bold text-[#141414]">{formatRupiah(total)}</span>
                                </div>
                                <Link
                                    href="/checkout"
                                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#141414] px-5 py-3 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-black/85"
                                >
                                    <span>Lanjut ke Checkout</span>
                                    <ArrowRightIcon className="size-3.5" />
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </StoreLayout>
    );
}
