import { Head, Link, useForm, usePage } from '@inertiajs/react';

import { ArrowRightIcon } from '../../components/Icons';
import ShoeCommentsSection from '../../components/ShoeCommentsSection';
import StoreLayout from '../../layouts/StoreLayout';
import { formatRupiah, getShoeSwatches, parseSizes } from '../../lib/format';
import type { SharedProps, Shoe, ShoeComment } from '../../types/store';

interface Props {
    shoe: Shoe;
    relatedShoes: Shoe[];
    comments: ShoeComment[];
}

export default function Show({ shoe, relatedShoes, comments }: Props) {
    const user = usePage<SharedProps>().props.auth?.user ?? null;
    const sizes = parseSizes(shoe.sizes);
    const swatches = getShoeSwatches(shoe.color);
    const { data, setData, post, processing, errors } = useForm({
        shoe_id: shoe.id,
        size: sizes[0] ?? '42',
        quantity: 1,
    });

    function handleAddToCart(event: React.FormEvent) {
        event.preventDefault();
        post('/cart');
    }

    return (
        <StoreLayout>
            <Head title={`${shoe.name} — STRIDE.`} />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <nav className="mb-6 flex items-center gap-2 text-xs text-[#7D7B74]">
                    <Link href="/catalog" className="hover:text-[#141414]">
                        Katalog
                    </Link>
                    <span>/</span>
                    {shoe.category && (
                        <>
                            <Link href={`/catalog?category=${shoe.category.slug}`} className="hover:text-[#141414]">
                                {shoe.category.name}
                            </Link>
                            <span>/</span>
                        </>
                    )}
                    <span className="font-semibold text-[#141414]">{shoe.name}</span>
                </nav>

                <div className="grid gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-black/8 bg-[#ECEAE4] p-8 sm:p-12">
                            <img
                                src={shoe.image_url || '/images/shoes/hero-runner.svg'}
                                alt={shoe.name}
                                className="size-full object-contain drop-shadow-xl"
                            />
                            {shoe.compare_at_price && (
                                <span className="absolute top-5 left-5 rounded-full bg-[#141414] px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                                    Promo
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="rounded-2xl border border-black/8 bg-white p-6 sm:p-8">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-[11px] font-bold tracking-[0.2em] text-[#7D7B74] uppercase">
                                    {shoe.brand}
                                </span>
                                <span className="rounded-full bg-[#ECEAE4] px-3 py-1 text-[11px] font-semibold text-[#52514D]">
                                    SKU: {shoe.sku}
                                </span>
                            </div>

                            <h1 className="mt-2 text-2xl leading-tight font-bold tracking-tight text-[#141414] sm:text-3xl">
                                {shoe.name}
                            </h1>

                            <div className="mt-3 flex items-center gap-2.5 text-xs text-[#6E6C65]">
                                <div className="flex items-center gap-1.5">
                                    {swatches.map((hex, index) => (
                                        <span
                                            key={index}
                                            style={{ backgroundColor: hex }}
                                            className="size-3 rounded-full ring-1 ring-black/15"
                                        />
                                    ))}
                                </div>
                                <span>{shoe.color}</span>
                            </div>

                            <div className="mt-5 flex items-baseline gap-3">
                                <span className="text-2xl font-bold text-[#141414]">{formatRupiah(shoe.price)}</span>
                                {shoe.compare_at_price && (
                                    <span className="text-sm text-[#9C9A93] line-through">
                                        {formatRupiah(shoe.compare_at_price)}
                                    </span>
                                )}
                            </div>

                            <p className="mt-4 text-sm leading-relaxed text-[#52514D]">{shoe.description}</p>

                            <form onSubmit={handleAddToCart} className="mt-6 space-y-5 border-t border-black/8 pt-6">
                                <div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-[#141414]">Pilih Ukuran (EU)</span>
                                        <span className="text-[#6E6C65]">Stok: {shoe.stock} pasang</span>
                                    </div>
                                    <div className="mt-2.5 flex flex-wrap gap-2">
                                        {sizes.map((size) => (
                                            <button
                                                key={size}
                                                type="button"
                                                onClick={() => setData('size', size)}
                                                className={`min-w-12 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                                    data.size === size
                                                        ? 'border-[#141414] bg-[#141414] text-white'
                                                        : 'border-black/12 bg-[#F6F5F2] text-[#141414] hover:border-black/35'
                                                }`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                    {errors.size && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.size}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="quantity" className="block text-xs font-bold text-[#141414]">
                                        Jumlah
                                    </label>
                                    <input
                                        id="quantity"
                                        type="number"
                                        min={1}
                                        max={Math.max(1, shoe.stock)}
                                        value={data.quantity}
                                        onChange={(event) =>
                                            setData('quantity', Number.parseInt(event.target.value, 10) || 1)
                                        }
                                        className="mt-1.5 w-28 rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2 text-sm outline-none focus:border-[#141414] focus:bg-white"
                                    />
                                    {errors.quantity && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.quantity}</p>
                                    )}
                                </div>

                                {user ? (
                                    <button
                                        type="submit"
                                        disabled={processing || shoe.stock <= 0}
                                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#141414] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:bg-black/25"
                                    >
                                        <span>
                                            {shoe.stock <= 0
                                                ? 'Stok Habis'
                                                : processing
                                                  ? 'Menambahkan...'
                                                  : 'Tambah ke Keranjang'}
                                        </span>
                                        {shoe.stock > 0 && !processing && <ArrowRightIcon className="size-3.5" />}
                                    </button>
                                ) : (
                                    <div className="space-y-2.5 rounded-xl border border-black/10 bg-[#F6F5F2] p-4">
                                        <p className="text-xs text-[#52514D]">
                                            Silakan masuk ke akun Anda terlebih dahulu untuk menambahkan sepatu ke
                                            keranjang.
                                        </p>
                                        <Link
                                            href="/login"
                                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#141414] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black/85"
                                        >
                                            <span>Masuk untuk Tambah ke Keranjang</span>
                                            <ArrowRightIcon className="size-3.5" />
                                        </Link>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>

                <ShoeCommentsSection shoeSlug={shoe.slug} comments={comments} />

                {relatedShoes.length > 0 && (
                    <section className="mt-14">
                        <h2 className="text-xl font-bold tracking-tight text-[#141414]">Sepatu Serupa Lainnya</h2>
                        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {relatedShoes.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/shoes/${item.slug}`}
                                    className="group block rounded-2xl border border-black/8 bg-white p-3 transition hover:border-black/20"
                                >
                                    <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#ECEAE4] p-4">
                                        <img
                                            src={item.image_url || '/images/shoes/hero-runner.svg'}
                                            alt={item.name}
                                            className="size-full object-contain transition group-hover:scale-105"
                                        />
                                    </div>
                                    <div className="px-1 pt-3 pb-1">
                                        <p className="text-[11px] font-semibold tracking-wider text-[#6E6C65] uppercase">
                                            {item.brand}
                                        </p>
                                        <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-[#141414]">
                                            {item.name}
                                        </p>
                                        <p className="mt-1 text-xs font-bold text-[#52514D]">
                                            {formatRupiah(item.price)}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </StoreLayout>
    );
}
