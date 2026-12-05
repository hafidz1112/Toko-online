import { useEffect, useState } from 'react';

const WISHLIST_STORAGE_KEY = 'stride:wishlist';

export function useWishlist() {
    const [wishlistIds, setWishlistIds] = useState<number[]>([]);

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                setWishlistIds(parsed.filter((id): id is number => typeof id === 'number'));
            }
        } catch {
            // Ignore malformed localStorage entries.
        }
    }, []);

    function toggleWishlist(shoeId: number) {
        setWishlistIds((prev) => {
            const next = prev.includes(shoeId) ? prev.filter((id) => id !== shoeId) : [...prev, shoeId];
            try {
                window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
            } catch {
                // Ignore storage quota errors.
            }
            return next;
        });
    }

    return { wishlistIds, toggleWishlist };
}
