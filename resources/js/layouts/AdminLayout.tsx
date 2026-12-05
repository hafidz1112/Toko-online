import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { DashboardIcon, LayoutIcon, QrCodeIcon, ReceiptIcon, ShoeIcon, TagIcon } from '../components/Icons';
import type { SharedProps } from '../types/store';

interface AdminLayoutProps {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
}

const navItems = [
    { href: '/admin', label: 'Ringkasan', icon: DashboardIcon, exact: true },
    { href: '/admin/shoes', label: 'Produk Sepatu', icon: ShoeIcon, exact: false },
    { href: '/admin/categories', label: 'Kategori', icon: TagIcon, exact: false },
    { href: '/admin/contents', label: 'Konten Etalase', icon: LayoutIcon, exact: false },
    { href: '/admin/orders', label: 'Pesanan', icon: ReceiptIcon, exact: false },
    { href: '/admin/qris', label: 'Pembayaran QRIS', icon: QrCodeIcon, exact: false },
];

export default function AdminLayout({ title, subtitle, actions, children }: AdminLayoutProps) {
    const page = usePage<SharedProps>();
    const currentUrl = page.url.split('?')[0];
    const user = page.props.auth?.user;
    const { toast, error } = page.flash;

    return (
        <div className="flex min-h-screen bg-zinc-100 text-zinc-900">
            <aside className="hidden w-64 shrink-0 flex-col bg-zinc-950 text-zinc-300 lg:flex">
                <div className="flex h-16 items-center gap-3 border-b border-zinc-800 px-6">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-orange-600 text-sm font-bold text-white">
                        S
                    </span>
                    <div>
                        <p className="text-sm font-bold tracking-tight text-white">STRIDE Admin</p>
                        <p className="text-[11px] text-zinc-400">CMS & Katalog Sepatu</p>
                    </div>
                </div>

                <nav className="flex-1 space-y-1 p-4">
                    {navItems.map((item) => {
                        const active = item.exact ? currentUrl === item.href : currentUrl.startsWith(item.href);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? 'bg-orange-600 text-white shadow-sm'
                                        : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                                }`}
                            >
                                <Icon className="size-4.5" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-zinc-800 p-4">
                    <div className="mb-3 rounded-xl bg-zinc-900 px-3.5 py-2.5">
                        <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
                        <p className="truncate text-[11px] text-zinc-400">{user?.email}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Link
                            href="/"
                            className="rounded-lg border border-zinc-800 px-3 py-2 text-center text-xs font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
                        >
                            Lihat Toko Publik
                        </Link>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="rounded-lg px-3 py-2 text-center text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-rose-400"
                        >
                            Keluar
                        </Link>
                    </div>
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="border-b border-zinc-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-zinc-900">{title}</h1>
                            {subtitle && <p className="mt-0.5 text-sm text-zinc-500">{subtitle}</p>}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {actions}
                            <Link
                                href="/"
                                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 lg:hidden"
                            >
                                Toko
                            </Link>
                        </div>
                    </div>

                    <div className="flex gap-1 overflow-x-auto border-t border-zinc-100 px-4 py-2 lg:hidden">
                        {navItems.map((item) => {
                            const active = item.exact ? currentUrl === item.href : currentUrl.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                                        active ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-8">
                    {typeof toast === 'string' && (
                        <div
                            role="status"
                            className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
                        >
                            {toast}
                        </div>
                    )}
                    {typeof error === 'string' && (
                        <div
                            role="alert"
                            className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
                        >
                            {error}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
