import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import { ArrowRightIcon, PhotoIcon, QrCodeIcon } from '../../components/Icons';
import StoreLayout from '../../layouts/StoreLayout';
import { formatRupiah } from '../../lib/format';
import type { CartItemView, PaymentSetting, SharedProps } from '../../types/store';

interface Props {
    items: CartItemView[];
    total: string;
    qris: PaymentSetting | null;
}

export default function Checkout({ items, total, qris }: Props) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth?.user;
    const [proofPreview, setProofPreview] = useState<string | null>(null);
    const qrisReady = Boolean(qris?.is_active && qris?.has_qr_image);

    const { data, setData, post, processing, errors } = useForm<{
        customer_name: string;
        customer_email: string;
        customer_phone: string;
        shipping_address: string;
        notes: string;
        payment_proof: File | null;
    }>({
        customer_name: user?.name ?? '',
        customer_email: user?.email ?? '',
        customer_phone: '',
        shipping_address: '',
        notes: '',
        payment_proof: null,
    });

    useEffect(() => {
        return () => {
            if (proofPreview) {
                URL.revokeObjectURL(proofPreview);
            }
        };
    }, [proofPreview]);

    const handleProofChange = (file: File | null) => {
        if (proofPreview) {
            URL.revokeObjectURL(proofPreview);
        }
        setData('payment_proof', file);
        setProofPreview(file ? URL.createObjectURL(file) : null);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!qrisReady) return;

        post('/checkout', {
            forceFormData: true,
        });
    };

    return (
        <StoreLayout>
            <Head title="Checkout & Pembayaran QRIS — STRIDE." />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-end justify-between border-b border-black/10 pb-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#141414] sm:text-3xl">
                            Checkout &amp; Pembayaran QRIS
                        </h1>
                        <p className="mt-1 text-sm text-[#6E6C65]">
                            Selesaikan pembayaran QRIS dan unggah bukti transfer sebelum membuat pesanan.
                        </p>
                    </div>
                    <Link href="/cart" className="text-xs font-semibold text-[#52514D] hover:text-[#141414]">
                        ← Kembali ke Keranjang
                    </Link>
                </div>

                {!qrisReady && (
                    <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
                        <p className="font-bold">Pembayaran QRIS belum tersedia</p>
                        <p className="mt-0.5 text-xs text-amber-800">
                            Admin belum mengunggah atau mengaktifkan QR code QRIS. Silakan coba lagi setelah QRIS aktif.
                        </p>
                    </div>
                )}

                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <div className="rounded-2xl border border-black/8 bg-white p-6 sm:p-8">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label htmlFor="customer_name" className="block text-xs font-bold text-[#141414]">
                                        Nama Penerima
                                    </label>
                                    <input
                                        id="customer_name"
                                        type="text"
                                        required
                                        value={data.customer_name}
                                        onChange={(e) => setData('customer_name', e.target.value)}
                                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                    />
                                    {errors.customer_name && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.customer_name}</p>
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
                                            type="email"
                                            required
                                            value={data.customer_email}
                                            onChange={(e) => setData('customer_email', e.target.value)}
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
                                            type="text"
                                            required
                                            value={data.customer_phone}
                                            onChange={(e) => setData('customer_phone', e.target.value)}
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
                                        rows={3}
                                        required
                                        value={data.shipping_address}
                                        onChange={(e) => setData('shipping_address', e.target.value)}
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
                                        type="text"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        placeholder="Misal: kirim dengan double box"
                                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                    />
                                </div>

                                <div className="border-t border-black/8 pt-4">
                                    <label htmlFor="payment_proof" className="block text-xs font-bold text-[#141414]">
                                        Bukti Pembayaran QRIS (Wajib)
                                    </label>
                                    <p className="mt-0.5 text-xs text-[#6E6C65]">
                                        Scan QRIS di samping, bayar sebesar{' '}
                                        <span className="font-bold text-[#141414]">{formatRupiah(total)}</span>, lalu
                                        unggah screenshot bukti berhasil (maks. 2 MB).
                                    </p>

                                    <label
                                        htmlFor="payment_proof"
                                        className="mt-2 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-black/20 bg-[#F6F5F2] px-4 py-3 text-xs font-semibold text-[#52514D] transition-colors hover:border-[#141414] hover:text-[#141414]"
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <PhotoIcon className="size-4 shrink-0" />
                                            {data.payment_proof
                                                ? data.payment_proof.name
                                                : 'Pilih foto bukti pembayaran QRIS (PNG / JPG / WEBP)'}
                                        </span>
                                        <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#141414] shadow-xs">
                                            Unggah Bukti
                                        </span>
                                    </label>
                                    <input
                                        id="payment_proof"
                                        type="file"
                                        accept="image/*"
                                        required
                                        onChange={(e) => handleProofChange(e.target.files?.[0] ?? null)}
                                        className="sr-only"
                                    />
                                    {errors.payment_proof && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.payment_proof}</p>
                                    )}

                                    {proofPreview && (
                                        <div className="mt-3 flex items-center gap-3 rounded-xl border border-black/8 bg-[#F6F5F2] p-2.5">
                                            <img
                                                src={proofPreview}
                                                alt="Pratinjau bukti pembayaran"
                                                className="size-16 rounded-lg object-cover"
                                            />
                                            <div className="min-w-0 flex-1 text-xs">
                                                <p className="truncate font-bold text-[#141414]">
                                                    {data.payment_proof?.name}
                                                </p>
                                                <p className="text-[#6E6C65]">Bukti pembayaran siap dikirim</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleProofChange(null)}
                                                className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing || !qrisReady}
                                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#141414] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <span>{processing ? 'Mengirim Pesanan...' : 'Saya Sudah Bayar, Buat Pesanan'}</span>
                                    {!processing && <ArrowRightIcon className="size-3.5" />}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="space-y-6 lg:col-span-5">
                        <div className="rounded-2xl border border-black/8 bg-white p-6">
                            <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#141414] uppercase">
                                    <QrCodeIcon className="size-4 text-[#FF4D1C]" />
                                    Pembayaran QRIS
                                </span>
                                <span className="rounded-full bg-[#F6F5F2] px-2.5 py-1 text-[11px] font-bold text-[#141414]">
                                    {formatRupiah(total)}
                                </span>
                            </div>

                            {qrisReady && qris ? (
                                <div className="mt-4 rounded-2xl border border-black/8 bg-[#F6F5F2] p-5 text-center">
                                    <p className="font-display text-base font-extrabold text-[#141414]">
                                        {qris.merchant_name}
                                    </p>
                                    {qris.account_label && (
                                        <p className="mt-0.5 text-xs font-medium text-[#6E6C65]">
                                            {qris.account_label}
                                        </p>
                                    )}
                                    <div className="mx-auto mt-3 aspect-square w-full max-w-[230px] overflow-hidden rounded-xl border border-black/8 bg-white p-2.5">
                                        <img
                                            src={`/payment/qris-image?v=${encodeURIComponent(qris.updated_at)}`}
                                            alt={`QRIS ${qris.merchant_name}`}
                                            className="h-full w-full object-contain"
                                        />
                                    </div>
                                    {qris.instructions && (
                                        <p className="mt-3 text-left text-xs leading-relaxed text-[#52514D]">
                                            {qris.instructions}
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-[#F6F5F2] p-6 text-center text-xs text-[#6E6C65]">
                                    <QrCodeIcon className="mx-auto mb-2 size-8 opacity-40" />
                                    QRIS belum tersedia saat ini.
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-black/8 bg-white p-6">
                            <h2 className="text-base font-bold text-[#141414]">Ringkasan Pesanan</h2>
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
                                <span className="text-sm font-medium text-[#6E6C65]">Total Pembayaran</span>
                                <span className="text-xl font-bold text-[#141414]">{formatRupiah(total)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </StoreLayout>
    );
}
