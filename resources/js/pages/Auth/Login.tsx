import { Form, Head, Link } from '@inertiajs/react';

import StoreLayout from '../../layouts/StoreLayout';

export default function Login() {
    return (
        <StoreLayout>
            <Head title="Masuk — STRIDE." />
            <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
                <div className="rounded-3xl border border-black/8 bg-white p-8">
                    <div className="mb-6">
                        <p className="text-[11px] font-bold tracking-[0.2em] text-[#7D7B74] uppercase">Akun STRIDE</p>
                        <h1 className="font-display mt-1 text-3xl font-extrabold text-[#141414] uppercase">
                            MASUK KE AKUN ANDA
                        </h1>
                        <p className="mt-1 text-xs text-[#6E6C65]">Kelola pesanan Anda atau akses panel admin toko.</p>
                    </div>

                    <Form action="/login" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="email" className="block text-xs font-bold text-[#141414]">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        placeholder="nama@email.com"
                                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#141414] focus:bg-white"
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="password" className="block text-xs font-bold text-[#141414]">
                                        Kata Sandi
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        required
                                        autoComplete="current-password"
                                        placeholder="••••••••"
                                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#141414] focus:bg-white"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
                                    )}
                                </div>

                                <label className="flex items-center gap-2 text-xs text-[#52514D]">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        value="1"
                                        className="size-4 rounded border-black/20 text-[#141414] focus:ring-[#141414]"
                                    />
                                    <span>Ingat saya selama 400 hari</span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-xl bg-[#141414] px-4 py-3 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-black/85 disabled:opacity-60"
                                >
                                    {processing ? 'Memproses...' : 'Masuk'}
                                </button>
                            </>
                        )}
                    </Form>

                    <div className="mt-6 rounded-2xl bg-[#EFECE6] p-4 text-xs text-[#52514D]">
                        <p className="font-bold text-[#141414]">Akun Demo (setelah seeding):</p>
                        <p className="mt-1">
                            Admin: <code className="font-mono text-[#141414]">admin@stridestore.id</code> /{' '}
                            <code className="font-mono text-[#141414]">password</code>
                        </p>
                        <p className="mt-0.5">
                            Pelanggan: <code className="font-mono text-[#141414]">test@example.com</code> /{' '}
                            <code className="font-mono text-[#141414]">password</code>
                        </p>
                    </div>

                    <p className="mt-6 text-center text-xs text-[#6E6C65]">
                        Belum punya akun?{' '}
                        <Link href="/register" className="font-bold text-[#141414] hover:underline">
                            Daftar sekarang
                        </Link>
                    </p>
                </div>
            </div>
        </StoreLayout>
    );
}
