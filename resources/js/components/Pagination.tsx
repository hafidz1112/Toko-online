import { Link } from '@inertiajs/react';

import type { PaginationLink } from '../types/store';

export default function Pagination({ links }: { links: PaginationLink[] }) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <nav aria-label="Navigasi halaman" className="flex flex-wrap items-center justify-center gap-1.5">
            {links.map((link, index) =>
                link.url ? (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                            link.active
                                ? 'bg-[#141414] text-white'
                                : 'border border-black/10 bg-white text-[#555550] hover:border-black/30 hover:text-[#141414]'
                        }`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ) : (
                    <span
                        key={index}
                        className="rounded-full border border-black/5 bg-[#ECEAE4] px-3.5 py-1.5 text-xs text-[#9C9A93]"
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ),
            )}
        </nav>
    );
}
