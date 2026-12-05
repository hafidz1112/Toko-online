import { Link, router, usePage } from '@inertiajs/react';

import { formatRupiah, getShoeSwatches, parseSizes } from '../lib/format';
import type { SharedProps, Shoe } from '../types/store';
import { CartIcon, HeartIcon } from './Icons';

interface ShoeCardProps {
    shoe: Shoe;
    wishlisted: boolean;
    onToggleWishlist: (shoeId: number) => void;
}

export default function ShoeCard({ shoe, wishlisted, onToggleWishlist }: ShoeCardProps) {
    const user = usePage<SharedProps>().props.auth?.user ?? null;
    const sizes = parseSizes(shoe.sizes);
    const swatches = getShoeSwatches(shoe.color);

    function handleQuickAdd(event: React.MouseEvent) {
        event.preventDefault();
        event.stopPropagation();

        if (!user) {
            router.get('/login');
            return;
        }

        if (shoe.stock <= 0) {
            router.get(`/shoes/${shoe.slug}`);
            return;
        }

        router.post(
            '/cart',
            {
                shoe_id: shoe.id,
                size: sizes[0] ?? '42',
                quantity: 1,
            },
            { preserveScroll: true },
        );
    }

    return (
        <article className="group flex flex-col rounded-2xl border border-black/8 bg-white p-3 transition hover:border-black/20">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#ECEAE4]">
                <Link href={`/shoes/${shoe.slug}`} className="block size-full p-4">
                    <img
                        src={shoe.image_url || '/images/shoes/hero-runner.svg'}
                        alt={shoe.name}
                        className="size-full object-contain transition duration-300 group-hover:scale-105"
                    />
                </Link>

                <button
                    type="button"
                    aria-label={`Simpan ${shoe.name} ke favorit`}
                    onClick={() => onToggleWishlist(shoe.id)}
                    className={`absolute top-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-full transition ${
                        wishlisted
                            ? 'bg-[#141414] text-white'
                            : 'bg-white/85 text-[#52514D] backdrop-blur-xs hover:bg-white hover:text-[#141414]'
                    }`}
                >
                    <HeartIcon className="size-3.5" filled={wishlisted} />
                </button>

                {shoe.compare_at_price && shoe.stock > 0 && (
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-[#141414] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
                        Promo
                    </span>
                )}

                {shoe.stock <= 0 && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#141414]/45">
                        <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141414]">
                            Stok Habis
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#6E6C65]">
                    <span className="tracking-wider uppercase">{shoe.brand}</span>
                    <span>{sizes.length} ukuran</span>
                </div>

                <Link
                    href={`/shoes/${shoe.slug}`}
                    className="mt-1 line-clamp-1 text-[15px] font-semibold text-[#141414] transition group-hover:text-black/70"
                >
                    {shoe.name}
                </Link>

                <div className="mt-1 flex items-center gap-2">
                    <div className="flex items-center gap-1">
                        {swatches.map((hex, index) => (
                            <span
                                key={`${shoe.id}-swatch-${index}`}
                                style={{ backgroundColor: hex }}
                                className="size-2 rounded-full ring-1 ring-black/15"
                            />
                        ))}
                    </div>
                    <span className="line-clamp-1 text-xs text-[#6E6C65]">{shoe.color}</span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-black/6 pt-3">
                    <div className="min-w-0">
                        <p className="text-sm font-bold text-[#141414]">{formatRupiah(shoe.price)}</p>
                        {shoe.compare_at_price && (
                            <p className="text-[11px] text-[#8C8A82] line-through">
                                {formatRupiah(shoe.compare_at_price)}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleQuickAdd}
                        disabled={shoe.stock <= 0}
                        title={!user && shoe.stock > 0 ? 'Masuk untuk menambahkan ke keranjang' : undefined}
                        aria-label={
                            !user && shoe.stock > 0
                                ? `Masuk untuk menambahkan ${shoe.name} ke keranjang`
                                : `Tambah ${shoe.name} ke keranjang`
                        }
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#141414] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:bg-black/20"
                    >
                        <CartIcon className="size-3.5" />
                        <span>{shoe.stock <= 0 ? 'Habis' : 'Beli'}</span>
                    </button>
                </div>
            </div>
        </article>
    );
}
