import { Link, router, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';

import { BagIcon, SearchIcon, UserIcon } from '../components/Icons';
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
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    function handleHeaderSearch(event: React.FormEvent) {
        event.preventDefault();
        const term = headerSearch.trim();
        router.get('/catalog', term ? { search: term } : {}, { preserveState: true });
    }

    const showPromo = promoBar ? promoBar.is_active : false;

    return (
        <div className="flex min-h-screen flex-col bg-[#F6F5F2] text-[#141414]">
            {showPromo && promoBar && (
                <div className="border-b border-black/10 bg-[#141414] px-4 py-2 text-center text-[11px] font-medium tracking-wide text-[#E6E4DD]">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
                        <span className="font-semibold text-white">{promoBar.title}</span>
                        {promoBar.subtitle && <span className="hidden text-zinc-500 sm:inline">·</span>}
                        {promoBar.subtitle && <span className="text-zinc-300">{promoBar.subtitle}</span>}
                        {promoBar.cta_label && promoBar.cta_href && (
                            <Link
                                href={promoBar.cta_href}
                                className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                            >
                                {promoBar.cta_label}
                            </Link>
                        )}
                    </div>
                </div>
            )}

            <header className="sticky top-0 z-30 border-b border-black/10 bg-[#F6F5F2]/95 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight text-[#141414]">
                            STRIDE.
                        </Link>

                        <nav className="hidden items-center gap-6 text-sm font-medium text-[#52514D] md:flex">
                            <Link href="/catalog" className="transition hover:text-[#141414]">
                                Katalog
                            </Link>
                            <Link href="/#koleksi" className="transition hover:text-[#141414]">
                                Koleksi
                            </Link>
                            <Link href="/#cerita" className="transition hover:text-[#141414]">
                                Tentang
                            </Link>
                            {user && (
                                <Link href="/my-orders" className="transition hover:text-[#141414]">
                                    Pesanan Saya
                                </Link>
                            )}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <form onSubmit={handleHeaderSearch} className="relative hidden lg:block">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#7D7B74]" />
                            <input
                                type="search"
                                value={headerSearch}
                                onChange={(event) => setHeaderSearch(event.target.value)}
                                placeholder="Cari sepatu..."
                                className="w-48 rounded-lg border border-black/12 bg-white py-1.5 pr-3 pl-9 text-xs text-[#141414] placeholder-[#8C8A82] outline-none transition focus:w-56 focus:border-[#141414]"
                            />
                        </form>

                        {user?.is_admin && (
                            <Link
                                href="/admin"
                                className="hidden rounded-lg border border-black/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#141414] transition hover:border-[#141414] sm:inline-flex"
                            >
                                Admin
                            </Link>
                        )}

                        <Link
                            href={user ? '/my-orders' : '/login'}
                            aria-label={user ? 'Pesanan Saya' : 'Masuk Akun'}
                            title={user ? `Akun: ${user.name}` : 'Masuk / Daftar'}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#141414] transition hover:bg-black/5"
                        >
                            <UserIcon className="size-4" />
                            <span className="hidden sm:inline">{user ? user.name.split(' ')[0] : 'Masuk'}</span>
                        </Link>

                        <Link
                            href="/cart"
                            aria-label="Keranjang Belanja"
                            className="inline-flex items-center gap-2 rounded-lg bg-[#141414] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-black/85"
                        >
                            <BagIcon className="size-4" />
                            <span>{cartCount}</span>
                        </Link>

                        {user && (
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#6E6C65] transition hover:bg-black/5 hover:text-[#141414] md:inline-flex"
                            >
                                Keluar
                            </Link>
                        )}

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-label="Toggle menu"
                            aria-expanded={mobileMenuOpen}
                            className="inline-flex items-center justify-center rounded-lg border border-black/12 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141414] md:hidden"
                        >
                            {mobileMenuOpen ? 'Tutup' : 'Menu'}
                        </button>
                    </div>
                </div>

                {mobileMenuOpen && (
                    <div className="border-t border-black/10 bg-[#F6F5F2] px-4 py-4 md:hidden">
                        <form onSubmit={handleHeaderSearch} className="relative mb-3">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#7D7B74]" />
                            <input
                                type="search"
                                value={headerSearch}
                                onChange={(event) => setHeaderSearch(event.target.value)}
                                placeholder="Cari nama, brand, atau warna..."
                                className="w-full rounded-lg border border-black/12 bg-white py-2 pr-3 pl-9 text-sm text-[#141414] outline-none focus:border-[#141414]"
                            />
                        </form>
                        <nav className="flex flex-col gap-2 text-sm font-medium text-[#141414]">
                            <Link
                                href="/catalog"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-lg px-2 py-1.5 hover:bg-black/5"
                            >
                                Katalog
                            </Link>
                            <Link
                                href="/#koleksi"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-lg px-2 py-1.5 hover:bg-black/5"
                            >
                                Koleksi
                            </Link>
                            <Link
                                href="/#cerita"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-lg px-2 py-1.5 hover:bg-black/5"
                            >
                                Tentang Kami
                            </Link>
                            {user && (
                                <Link
                                    href="/my-orders"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 hover:bg-black/5"
                                >
                                    Pesanan Saya
                                </Link>
                            )}
                            {user?.is_admin && (
                                <Link
                                    href="/admin"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 font-semibold hover:bg-black/5"
                                >
                                    Panel Admin
                                </Link>
                            )}
                            {user && (
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="rounded-lg px-2 py-1.5 text-left text-rose-700 hover:bg-rose-50"
                                >
                                    Keluar
                                </Link>
                            )}
                        </nav>
                    </div>
                )}
            </header>

            {(typeof toast === 'string' || typeof error === 'string' || typeof status === 'string') && (
                <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                    {typeof toast === 'string' && (
                        <div
                            role="status"
                            className="rounded-xl border border-black/10 bg-[#141414] px-4 py-3 text-sm font-medium text-white"
                        >
                            {toast}
                        </div>
                    )}
                    {typeof status === 'string' && (
                        <div
                            role="status"
                            className="mt-2 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium text-[#141414]"
                        >
                            {status}
                        </div>
                    )}
                    {typeof error === 'string' && (
                        <div
                            role="alert"
                            className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
                        >
                            {error}
                        </div>
                    )}
                </div>
            )}

            <main className="flex-1">{children}</main>

            <footer className="mt-20 border-t border-black/10 bg-[#EFECE6]">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
                        <div className="max-w-sm">
                            <Link
                                href="/"
                                className="font-display text-2xl font-extrabold tracking-tight text-[#141414]"
                            >
                                STRIDE.
                            </Link>
                            <p className="mt-2.5 text-sm leading-relaxed text-[#52514D]">
                                Toko sepatu kurasi untuk lari, lifestyle, basket, dan trail dengan pengemasan double-box
                                dan kontrol kualitas sebelum pengiriman.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-10 text-sm sm:gap-16">
                            <div className="space-y-2.5">
                                <p className="text-xs font-bold tracking-wider text-[#141414] uppercase">Belanja</p>
                                <ul className="space-y-2 text-[#52514D]">
                                    <li>
                                        <Link href="/catalog" className="hover:text-[#141414]">
                                            Semua Sepatu
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/#koleksi" className="hover:text-[#141414]">
                                            Kategori
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/cart" className="hover:text-[#141414]">
                                            Keranjang
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-2.5">
                                <p className="text-xs font-bold tracking-wider text-[#141414] uppercase">Akun</p>
                                <ul className="space-y-2 text-[#52514D]">
                                    <li>
                                        <Link href={user ? '/my-orders' : '/login'} className="hover:text-[#141414]">
                                            {user ? 'Pesanan Saya' : 'Masuk'}
                                        </Link>
                                    </li>
                                    {!user && (
                                        <li>
                                            <Link href="/register" className="hover:text-[#141414]">
                                                Daftar Akun
                                            </Link>
                                        </li>
                                    )}
                                    <li>
                                        <Link href="/#cerita" className="hover:text-[#141414]">
                                            Tentang STRIDE
                                        </Link>
                                    </li>
                                    {user?.is_admin && (
                                        <li>
                                            <Link
                                                href="/admin"
                                                className="font-semibold text-[#141414] hover:underline"
                                            >
                                                Dashboard Admin
                                            </Link>
                                        </li>
                                    )}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-black/10 pt-6 text-xs text-[#6E6C65] sm:flex-row sm:items-center">
                        <p>© 2026 STRIDE Footwear. Seluruh hak cipta dilindungi.</p>
                        <p>Kurasi Sepatu &amp; Performa</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
