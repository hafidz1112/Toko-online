import { Head, useForm } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import { PhotoIcon, QrCodeIcon } from '../../../components/Icons';
import AdminLayout from '../../../layouts/AdminLayout';
import type { PaymentSetting } from '../../../types/store';

interface Props {
    qris: PaymentSetting | null;
}

export default function AdminQrisIndex({ qris }: Props) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const { data, setData, post, processing, errors } = useForm<{
        merchant_name: string;
        account_label: string;
        instructions: string;
        qr_image: File | null;
        is_active: boolean;
    }>({
        merchant_name: qris?.merchant_name ?? 'STRIDE. Store',
        account_label: qris?.account_label ?? '',
        instructions:
            qris?.instructions ??
            'Scan QR code melalui aplikasi e-wallet atau mobile banking Anda, selesaikan pembayaran sesuai total tagihan, lalu unggah bukti transfer sebelum mengirim pesanan.',
        qr_image: null,
        is_active: qris?.is_active ?? true,
    });

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleFileChange = (file: File | null) => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setData('qr_image', file);
        setPreviewUrl(file ? URL.createObjectURL(file) : null);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/qris', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                if (previewUrl) {
                    URL.revokeObjectURL(previewUrl);
                    setPreviewUrl(null);
                }
                setData('qr_image', null);
            },
        });
    };

    const activeQrUrl = previewUrl
        ? previewUrl
        : qris?.has_qr_image
          ? `/payment/qris-image?v=${encodeURIComponent(qris.updated_at)}`
          : null;

    return (
        <AdminLayout
            title="Pembayaran QRIS"
            subtitle="Unggah dan kelola gambar QR code QRIS yang wajib dibayar pelanggan saat checkout."
        >
            <Head title="Pembayaran QRIS — Admin STRIDE." />

            <div className="grid gap-6 lg:grid-cols-12">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-2xl border border-black/8 bg-white p-6 lg:col-span-7"
                >
                    <div className="flex items-center justify-between border-b border-black/8 pb-4">
                        <div>
                            <h2 className="font-display text-lg font-extrabold tracking-tight text-[#141414]">
                                Pengaturan Merchant & QRIS
                            </h2>
                            <p className="text-xs text-[#6B6A65]">
                                Gambar QR disimpan di database agar tetap aman pada server container.
                            </p>
                        </div>
                        <span
                            className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                                qris?.is_active && qris?.has_qr_image
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                            }`}
                        >
                            {qris?.is_active && qris?.has_qr_image ? 'Aktif' : 'Belum Siap'}
                        </span>
                    </div>

                    <div>
                        <label htmlFor="merchant_name" className="block text-xs font-bold text-[#141414]">
                            Nama Merchant QRIS
                        </label>
                        <input
                            id="merchant_name"
                            type="text"
                            required
                            value={data.merchant_name}
                            onChange={(e) => setData('merchant_name', e.target.value)}
                            placeholder="Contoh: STRIDE OFFICIAL"
                            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                        />
                        {errors.merchant_name && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.merchant_name}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="account_label" className="block text-xs font-bold text-[#141414]">
                            NMID / Keterangan Rekening (opsional)
                        </label>
                        <input
                            id="account_label"
                            type="text"
                            value={data.account_label}
                            onChange={(e) => setData('account_label', e.target.value)}
                            placeholder="Contoh: NMID ID1020304050 • Bank BCA"
                            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                        />
                        {errors.account_label && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.account_label}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="instructions" className="block text-xs font-bold text-[#141414]">
                            Instruksi Pembayaran untuk Pelanggan
                        </label>
                        <textarea
                            id="instructions"
                            rows={3}
                            value={data.instructions}
                            onChange={(e) => setData('instructions', e.target.value)}
                            placeholder="Langkah singkat cara scan QRIS dan mengunggah bukti pembayaran"
                            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                        />
                        {errors.instructions && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.instructions}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="qr_image" className="block text-xs font-bold text-[#141414]">
                            Gambar QR Code QRIS {qris?.has_qr_image ? '(opsional jika tidak mengganti)' : '(wajib)'}
                        </label>
                        <label
                            htmlFor="qr_image"
                            className="mt-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-black/20 bg-[#F6F5F2] px-4 py-3 text-xs font-semibold text-[#52514D] transition-colors hover:border-[#141414] hover:text-[#141414]"
                        >
                            <span className="flex items-center gap-2.5">
                                <PhotoIcon className="size-4 shrink-0" />
                                {data.qr_image
                                    ? data.qr_image.name
                                    : qris?.has_qr_image
                                      ? 'Pilih gambar baru untuk mengganti QR code'
                                      : 'Pilih gambar QR code (PNG / JPG / WEBP, maks. 2 MB)'}
                            </span>
                            <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#141414] shadow-xs">
                                Pilih File
                            </span>
                        </label>
                        <input
                            id="qr_image"
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                            className="sr-only"
                        />
                        {errors.qr_image && <p className="mt-1 text-xs font-medium text-rose-600">{errors.qr_image}</p>}
                    </div>

                    <label className="flex items-center gap-3 rounded-xl border border-black/10 bg-[#F6F5F2] px-4 py-3 text-sm">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="size-4 rounded accent-[#141414]"
                        />
                        <span>
                            <span className="block font-bold text-[#141414]">Aktifkan Pembayaran QRIS</span>
                            <span className="block text-xs text-[#6B6A65]">
                                Jika dinonaktifkan, pelanggan tidak dapat menyelesaikan checkout sampai QRIS diaktifkan.
                            </span>
                        </span>
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-[#141414] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#FF4D1C] disabled:opacity-50 sm:w-auto"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Pengaturan QRIS'}
                    </button>
                </form>

                <div className="lg:col-span-5">
                    <div className="rounded-2xl border border-black/8 bg-white p-6">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6B6A65]">
                            <QrCodeIcon className="size-4 text-[#FF4D1C]" />
                            Pratinjau Kartu QRIS Checkout
                        </div>

                        <div className="mt-4 rounded-2xl border border-black/10 bg-[#F6F5F2] p-5 text-center">
                            <p className="font-display text-lg font-extrabold tracking-tight text-[#141414]">
                                {data.merchant_name || 'STRIDE. Store'}
                            </p>
                            {data.account_label && (
                                <p className="mt-0.5 text-xs font-semibold text-[#6B6A65]">{data.account_label}</p>
                            )}

                            <div className="mx-auto mt-4 flex aspect-square w-full max-w-[260px] items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-white p-3">
                                {activeQrUrl ? (
                                    <img
                                        src={activeQrUrl}
                                        alt={`QRIS ${data.merchant_name || 'STRIDE'}`}
                                        className="h-full w-full object-contain"
                                    />
                                ) : (
                                    <div className="space-y-2 text-center text-[#8B8982]">
                                        <QrCodeIcon className="mx-auto size-10 opacity-50" />
                                        <p className="text-xs font-semibold">Belum ada gambar QRIS diunggah</p>
                                    </div>
                                )}
                            </div>

                            {data.instructions && (
                                <p className="mt-4 text-left text-xs leading-relaxed text-[#52514D]">
                                    {data.instructions}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
