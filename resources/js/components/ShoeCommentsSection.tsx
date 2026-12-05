import { router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { formatDateTime } from '../lib/format';
import type { SharedProps, ShoeComment } from '../types/store';
import { PhotoIcon, StarIcon, TrashIcon } from './Icons';

interface ShoeCommentsSectionProps {
    shoeSlug: string;
    comments: ShoeComment[];
}

export default function ShoeCommentsSection({ shoeSlug, comments }: ShoeCommentsSectionProps) {
    const user = usePage<SharedProps>().props.auth?.user ?? null;
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{
        author_name: string;
        rating: number;
        body: string;
        photo: File | null;
    }>({
        author_name: user?.name ?? '',
        rating: 5,
        body: '',
        photo: null,
    });

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const ratedComments = comments.filter((c) => typeof c.rating === 'number' && c.rating > 0);
    const averageRating =
        ratedComments.length > 0
            ? (ratedComments.reduce((sum, item) => sum + (item.rating ?? 0), 0) / ratedComments.length).toFixed(1)
            : null;

    function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setData('photo', file);
        setPreviewUrl(file ? URL.createObjectURL(file) : null);
    }

    function clearSelectedPhoto() {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        setData('photo', null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        post(`/shoes/${shoeSlug}/comments`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                reset('body', 'photo');
                clearSelectedPhoto();
            },
        });
    }

    function handleDelete(commentId: number) {
        if (!window.confirm('Hapus komentar ini?')) {
            return;
        }
        router.delete(`/comments/${commentId}`, { preserveScroll: true });
    }

    return (
        <section id="komentar" className="mt-14 border-t border-black/10 pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-[#141414] sm:text-2xl">
                        Komentar &amp; Foto Pembeli
                    </h2>
                    <p className="mt-1 text-sm text-[#6E6C65]">
                        {comments.length === 0
                            ? 'Belum ada komentar untuk sepatu ini. Jadilah yang pertama berbagi ulasan.'
                            : `${comments.length} komentar tercatat${averageRating ? ` · Rata-rata ${averageRating} / 5` : ''}`}
                    </p>
                </div>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4 rounded-2xl border border-black/8 bg-white p-5 sm:p-6"
                    >
                        <div>
                            <h3 className="text-base font-bold text-[#141414]">Tulis Komentar</h3>
                            {user && (
                                <p className="mt-0.5 text-xs text-[#6E6C65]">
                                    Mengirim sebagai <span className="font-semibold text-[#141414]">{user.name}</span>
                                </p>
                            )}
                        </div>

                        {!user && (
                            <div>
                                <label htmlFor="comment_author" className="block text-xs font-semibold text-[#141414]">
                                    Nama Anda
                                </label>
                                <input
                                    id="comment_author"
                                    type="text"
                                    required
                                    value={data.author_name}
                                    onChange={(event) => setData('author_name', event.target.value)}
                                    placeholder="Contoh: Raka Pratama"
                                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                />
                                {errors.author_name && (
                                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.author_name}</p>
                                )}
                            </div>
                        )}

                        <div>
                            <span className="block text-xs font-semibold text-[#141414]">Penilaian</span>
                            <div className="mt-1.5 flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        aria-label={`Beri ${star} bintang`}
                                        onClick={() => setData('rating', star)}
                                        className={`rounded-lg p-1 transition ${
                                            star <= data.rating
                                                ? 'text-[#141414]'
                                                : 'text-[#C8C5BC] hover:text-[#6E6C65]'
                                        }`}
                                    >
                                        <StarIcon className="size-5" filled={star <= data.rating} />
                                    </button>
                                ))}
                                <span className="ml-2 text-xs font-medium text-[#6E6C65]">{data.rating} / 5</span>
                            </div>
                            {errors.rating && <p className="mt-1 text-xs font-medium text-rose-600">{errors.rating}</p>}
                        </div>

                        <div>
                            <label htmlFor="comment_body" className="block text-xs font-semibold text-[#141414]">
                                Komentar
                            </label>
                            <textarea
                                id="comment_body"
                                rows={4}
                                required
                                value={data.body}
                                onChange={(event) => setData('body', event.target.value)}
                                placeholder="Bagikan pendapat Anda soal kenyamanan, ukuran, atau tampilan produk..."
                                className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#141414] focus:bg-white"
                            />
                            {errors.body && <p className="mt-1 text-xs font-medium text-rose-600">{errors.body}</p>}
                        </div>

                        <div>
                            <label htmlFor="comment_photo" className="block text-xs font-semibold text-[#141414]">
                                Lampirkan Foto (Opsional, maks 2MB)
                            </label>
                            <div className="mt-1.5">
                                <label
                                    htmlFor="comment_photo"
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-black/15 bg-[#F6F5F2] px-3.5 py-2 text-xs font-semibold text-[#141414] transition hover:border-[#141414] hover:bg-white"
                                >
                                    <PhotoIcon className="size-4" />
                                    <span>{data.photo ? 'Ganti Foto' : 'Pilih Foto'}</span>
                                </label>
                                <input
                                    ref={fileInputRef}
                                    id="comment_photo"
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                    className="sr-only"
                                />
                            </div>
                            {errors.photo && <p className="mt-1 text-xs font-medium text-rose-600">{errors.photo}</p>}

                            {previewUrl && (
                                <div className="mt-3 flex items-start gap-3 rounded-xl border border-black/10 bg-[#F6F5F2] p-2.5">
                                    <img
                                        src={previewUrl}
                                        alt="Pratinjau foto komentar"
                                        className="size-20 rounded-lg object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-semibold text-[#141414]">
                                            {data.photo?.name}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={clearSelectedPhoto}
                                            className="mt-1.5 text-xs font-semibold text-rose-600 hover:underline"
                                        >
                                            Hapus foto
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-[#141414] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-black/85 disabled:opacity-60"
                        >
                            {processing ? 'Mengirim...' : 'Kirim Komentar'}
                        </button>
                    </form>
                </div>

                <div className="space-y-4 lg:col-span-7">
                    {comments.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center">
                            <p className="text-sm font-semibold text-[#141414]">Belum ada komentar.</p>
                            <p className="mt-1 text-xs text-[#6E6C65]">
                                Kirim komentar dan foto Anda lewat formulir di samping.
                            </p>
                        </div>
                    ) : (
                        comments.map((comment) => {
                            const canDelete = Boolean(user && (user.is_admin || user.id === comment.user_id));

                            return (
                                <article
                                    key={comment.id}
                                    className="rounded-2xl border border-black/8 bg-white p-5 sm:p-6"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <div className="flex items-center gap-2.5">
                                                <p className="text-sm font-bold text-[#141414]">
                                                    {comment.author_name}
                                                </p>
                                                {comment.user_id !== null && (
                                                    <span className="rounded-md bg-[#EFECE6] px-2 py-0.5 text-[10px] font-semibold text-[#52514D]">
                                                        Anggota
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-0.5 text-xs text-[#6E6C65]">
                                                {formatDateTime(comment.created_at)}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            {typeof comment.rating === 'number' && comment.rating > 0 && (
                                                <div
                                                    className="flex items-center gap-0.5 text-[#141414]"
                                                    aria-label={`Penilaian ${comment.rating} dari 5`}
                                                >
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <StarIcon
                                                            key={star}
                                                            className={`size-3.5 ${
                                                                star <= (comment.rating ?? 0)
                                                                    ? 'text-[#141414]'
                                                                    : 'text-[#D6D3CB]'
                                                            }`}
                                                            filled={star <= (comment.rating ?? 0)}
                                                        />
                                                    ))}
                                                </div>
                                            )}

                                            {canDelete && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(comment.id)}
                                                    aria-label="Hapus komentar"
                                                    className="rounded-lg p-1.5 text-[#7D7B74] transition hover:bg-rose-50 hover:text-rose-600"
                                                >
                                                    <TrashIcon className="size-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-[#2D2C29]">
                                        {comment.body}
                                    </p>

                                    {comment.has_photo && (
                                        <div className="mt-4">
                                            <button
                                                type="button"
                                                onClick={() => setLightboxUrl(`/comments/${comment.id}/photo`)}
                                                className="group overflow-hidden rounded-xl border border-black/10 bg-[#ECEAE4]"
                                            >
                                                <img
                                                    src={`/comments/${comment.id}/photo`}
                                                    alt={`Foto ulasan dari ${comment.author_name}`}
                                                    className="max-h-56 w-auto object-cover transition group-hover:opacity-90"
                                                />
                                            </button>
                                        </div>
                                    )}
                                </article>
                            );
                        })
                    )}
                </div>
            </div>

            {lightboxUrl && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setLightboxUrl(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                >
                    <div className="relative max-h-[90vh] max-w-3xl" onClick={(event) => event.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setLightboxUrl(null)}
                            className="absolute -top-10 right-0 rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25"
                        >
                            Tutup
                        </button>
                        <img
                            src={lightboxUrl}
                            alt="Foto komentar ukuran penuh"
                            className="max-h-[85vh] rounded-2xl object-contain"
                        />
                    </div>
                </div>
            )}
        </section>
    );
}
