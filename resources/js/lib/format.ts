import type { OrderStatus } from '../types/store';

export function formatRupiah(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') {
        return 'Rp 0';
    }

    const numeric = typeof value === 'number' ? value : Number.parseFloat(value);
    if (Number.isNaN(numeric)) {
        return 'Rp 0';
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(numeric);
}

export function parseSizes(sizes: string): string[] {
    return sizes
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
}

const COLOR_HEX_MAP: Array<[RegExp, string]> = [
    [/black|obsidian|charcoal/i, '#18181B'],
    [/white|ivory|chalk|cream/i, '#F5F4F0'],
    [/crimson|red/i, '#B91C1C'],
    [/cobalt|blue/i, '#2563EB'],
    [/sand|espresso|brown|gum|ochre|terracotta/i, '#8B6F4E'],
    [/grey|slate/i, '#71717A'],
    [/olive|forest|green/i, '#3F6212'],
    [/amber|gold|yellow/i, '#D97706'],
];

export function getShoeSwatches(color: string): string[] {
    const matched: string[] = [];
    for (const [pattern, hex] of COLOR_HEX_MAP) {
        if (pattern.test(color) && !matched.includes(hex)) {
            matched.push(hex);
        }
    }
    if (matched.length === 0) {
        return ['#18181B', '#A1A1AA', '#E5E4DF'];
    }
    if (matched.length === 1) {
        matched.push('#D4D4D8');
    }
    return matched.slice(0, 3);
}

export function formatDateTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
    pending: {
        label: 'Menunggu Pembayaran',
        className: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    },
    paid: {
        label: 'Dibayar',
        className: 'bg-sky-50 text-sky-800 ring-sky-600/20',
    },
    shipped: {
        label: 'Dikirim',
        className: 'bg-indigo-50 text-indigo-800 ring-indigo-600/20',
    },
    completed: {
        label: 'Selesai',
        className: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
    },
    cancelled: {
        label: 'Dibatalkan',
        className: 'bg-rose-50 text-rose-800 ring-rose-600/20',
    },
};
