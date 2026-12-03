import { Form, Head, Link } from '@inertiajs/react';

import StoreLayout from '../../layouts/StoreLayout';

export default function Register() {
    return (
        <StoreLayout>
            <Head title="Daftar Akun — STRIDE." />
            <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
                <div className="rounded-3xl border border-black/8 bg-white p-8">
                    <div className="mb-6">
                        <p className="text-[11px] font-bold tracking-[0.2em] text-[#7D7B74] uppercase">
                            Buat Akun Baru
                        </p>
                        <h1 className="font-display mt-1 text-3xl font-extrabold text-[#141414] uppercase">
                            BERGABUNG DENGAN STRIDE
                        </h1>
                        <p className="mt-1 text-xs text-[#6E6C65]">Simpan riwayat pesanan dan checkout lebih cepat.</p>
                    </div>

                    <Form action="/register" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="name" className="block text-xs font-bold text-[#141414]">
                                        Nama Lengkap
                                    </label>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="Raka Pratama"
                                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#141414] focus:bg-white"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="email" className="block text-xs font-bold text-[#141414]">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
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
                                        placeholder="Minimal 8 karakter"
                                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#141414] focus:bg-white"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password_confirmation"
                                        className="block text-xs font-bold text-[#141414]"
                                    >
                                        Konfirmasi Kata Sandi
                                    </label>
                                    <input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
                                        required
                                        placeholder="Ulangi kata sandi"
                                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#F6F5F2] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#141414] focus:bg-white"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-xl bg-[#141414] px-4 py-3 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-black/85 disabled:opacity-60"
                                >
                                    {processing ? 'Mendaftarkan...' : 'Daftar'}
                                </button>
                            </>
                        )}
                    </Form>

                    <p className="mt-6 text-center text-xs text-[#6E6C65]">
                        Sudah punya akun?{' '}
                        <Link href="/login" className="font-bold text-[#141414] hover:underline">
                            Masuk di sini
                        </Link>
                    </p>
                </div>
            </div>
        </StoreLayout>
    );
}
