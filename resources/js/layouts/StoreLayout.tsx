import { Link, router, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';

import { BagIcon, HeartIcon, SearchIcon, UserIcon } from '../components/Icons';
import type { SharedProps, StoreContent } from '../types/store';

interface StoreLayoutProps {
    children: ReactNode;
    promoBar?: StoreContent | null;
    initialSearch?: string;
}

export default function StoreLayout({ children, promoBar, initialSearch = '' }: StoreLayoutProps) {
    const page = usePage<SharedProps>();
    const { auth, cartCount, status } = page.props;
    const { toast, error } = page.flash;
    const user = auth?.user ?? null;
    const [headerSearch, setHeaderSearch] = useState(initialSearch);

    function handleHeaderSearch(event: React.FormEvent) {
        event.preventDefault();
        const term = headerSearch.trim();
        router.get('/', term ? { search: term } : {}, { preserveState: true });
    }

    const showPromo = promoBar ? promoBar.is_active : true;

    return (
        <div className="flex min-h-screen flex-col bg-[#F6F5F2] text-[#141414]">
            {showPromo && (
                <div className="bg-[#111111] px-4 py-2 text-center text-[10px] font-semibold tracking-[0.18em] text-[#E6E4DD] uppercase sm:text-[11px]">
                    {promoBar ? (
                        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
                            <span>{promoBar.title}</span>
                            {promoBar.subtitle && <span className="hidden text-zinc-500 sm:inline">|</span>}
                            {promoBar.subtitle && <span className="text-zinc-300">{promoBar.subtitle}</span>}
                            {promoBar.cta_label && promoBar.cta_href && (
                                <Link
                                    href={promoBar.cta_href}
                                    className="text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                                >
                                    {promoBar.cta_label}
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-1">
                            <span>GRATIS ONGKIR MIN. RP 1.000.000</span>
                            <span className="text-zinc-600">|</span>
                            <span>100% PRODUK ORIGINAL</span>
                            <span className="hidden text-zinc-600 sm:inline">|</span>
                            <span className="hidden sm:inline">KOLEKSI EDISI TERBATAS</span>
                        </div>
                    )}
                </div>
            )}

            <header className="sticky top-0 z-30 border-b border-black/8 bg-[#F6F5F2]/92 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight text-[#141414]">
                            STRIDE.
                        </Link>

                        <nav className="hidden items-center gap-6 text-[13px] font-medium text-[#52514D] lg:flex">
                            <Link href="/#katalog" className="transition hover:text-[#141414]">
                                Katalog
                            </Link>
                            <Link href="/#koleksi" className="transition hover:text-[#141414]">
                                Koleksi
                            </Link>
                            <Link href="/#unggulan" className="transition hover:text-[#141414]">
                                Unggulan
                            </Link>
                            <Link href="/#cerita" className="transition hover:text-[#141414]">
                                Tentang Kami
                            </Link>
                            {user && (
                                <Link href="/my-orders" className="transition hover:text-[#141414]">
                                    Pesanan Saya
                                </Link>
                            )}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <form onSubmit={handleHeaderSearch} className="relative hidden md:block">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#8C8A82]" />
                            <input
                                type="search"
                                value={headerSearch}
                                onChange={(event) => setHeaderSearch(event.target.value)}
                                placeholder="Cari sneakers..."
                                className="w-48 rounded-full border border-black/10 bg-[#ECEAE4] py-1.5 pr-4 pl-9 text-xs text-[#141414] placeholder-[#8C8A82] outline-none transition focus:w-56 focus:border-black/30 focus:bg-white"
                            />
                        </form>

                        {user?.is_admin && (
                            <Link
                                href="/admin"
                                className="hidden rounded-full bg-[#141414] px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-white transition hover:bg-black/80 sm:inline-flex"
                            >
                                Panel Admin
                            </Link>
                        )}

                        <Link
                            href={user ? '/my-orders' : '/login'}
                            aria-label={user ? 'Pesanan Saya' : 'Masuk Akun'}
                            title={user ? `Akun: ${user.name}` : 'Masuk / Daftar'}
                            className="inline-flex size-9 items-center justify-center rounded-full text-[#141414] transition hover:bg-black/5"
                        >
                            <UserIcon className="size-4.5" />
                        </Link>

                        <Link
                            href="/#unggulan"
                            aria-label="Produk Unggulan"
                            title="Produk Unggulan"
                            className="hidden size-9 items-center justify-center rounded-full text-[#141414] transition hover:bg-black/5 sm:inline-flex"
                        >
                            <HeartIcon className="size-4.5" />
                        </Link>

                        <Link
                            href="/cart"
                            aria-label="Keranjang Belanja"
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-[#141414] transition hover:bg-black/5"
                        >
                            <BagIcon className="size-4.5" />
                            <span>({cartCount})</span>
                        </Link>

                        {user && (
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="hidden rounded-full border border-black/12 px-3 py-1.5 text-[11px] font-semibold text-[#52514D] transition hover:border-black/30 hover:text-[#141414] sm:inline-flex"
                            >
                                Keluar
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            {(typeof toast === 'string' || typeof error === 'string' || typeof status === 'string') && (
                <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                    {typeof toast === 'string' && (
                        <div
                            role="status"
                            className="rounded-xl border border-black/10 bg-[#141414] px-4 py-3 text-xs font-medium text-white shadow-sm"
                        >
                            {toast}
                        </div>
                    )}
                    {typeof status === 'string' && (
                        <div
                            role="status"
                            className="mt-2 rounded-xl border border-black/10 bg-white px-4 py-3 text-xs font-medium text-[#141414]"
                        >
                            {status}
                        </div>
                    )}
                    {typeof error === 'string' && (
                        <div
                            role="alert"
                            className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
                        >
                            {error}
                        </div>
                    )}
                </div>
            )}

            <main className="flex-1">{children}</main>

            <footer className="mt-20 border-t border-black/10 bg-[#F6F5F2]">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="grid gap-10 md:grid-cols-12">
                        <div className="md:col-span-5">
                            <Link
                                href="/"
                                className="font-display text-3xl font-extrabold tracking-tight text-[#141414]"
                            >
                                STRIDE.
                            </Link>
                            <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#6E6C65]">
                                Lebih dari sekadar sneakers. Kurasi sepatu lari, lifestyle, basket, dan trail autentik
                                untuk setiap langkah Anda.
                            </p>
                            <div className="mt-5 flex items-center gap-2.5 text-xs font-semibold text-[#141414]">
                                <span className="inline-flex size-8 items-center justify-center rounded-full border border-black/15">
                                    IG
                                </span>
                                <span className="inline-flex size-8 items-center justify-center rounded-full border border-black/15">
                                    TT
                                </span>
                                <span className="inline-flex size-8 items-center justify-center rounded-full border border-black/15">
                                    YT
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-6 text-xs md:col-span-7">
                            <div className="space-y-2.5">
                                <p className="font-bold text-[#141414]">Toko</p>
                                <ul className="space-y-2 text-[#6E6C65]">
                                    <li>
                                        <Link href="/#katalog" className="hover:text-[#141414]">
                                            Semua Produk
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/#unggulan" className="hover:text-[#141414]">
                                            Pilihan Unggulan
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/#koleksi" className="hover:text-[#141414]">
                                            Koleksi Kategori
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/cart" className="hover:text-[#141414]">
                                            Keranjang Belanja
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-2.5">
                                <p className="font-bold text-[#141414]">Bantuan</p>
                                <ul className="space-y-2 text-[#6E6C65]">
                                    <li>
                                        <Link href={user ? '/my-orders' : '/login'} className="hover:text-[#141414]">
                                            Lacak Pesanan
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/#keunggulan" className="hover:text-[#141414]">
                                            Pengiriman Ekspres
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/#keunggulan" className="hover:text-[#141414]">
                                            Kebijakan Retur
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/#katalog" className="hover:text-[#141414]">
                                            Panduan Ukuran EU
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-2.5">
                                <p className="font-bold text-[#141414]">Perusahaan</p>
                                <ul className="space-y-2 text-[#6E6C65]">
                                    <li>
                                        <Link href="/#cerita" className="hover:text-[#141414]">
                                            Tentang Kami
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/#budaya" className="hover:text-[#141414]">
                                            Cerita Komunitas
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href={user?.is_admin ? '/admin' : '/login'}
                                            className="hover:text-[#141414]"
                                        >
                                            {user?.is_admin ? 'Dashboard Admin' : 'Masuk / Daftar'}
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-black/8 pt-6 text-[11px] text-[#7D7B74] sm:flex-row sm:items-center">
                        <p>© 2026 STRIDE. Hak cipta dilindungi.</p>
                        <p className="font-display text-xs font-bold tracking-[0.14em] text-[#141414] uppercase">
                            SNEAKERS MOVE PEOPLE.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
