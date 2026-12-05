export interface User {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    sort_order: number;
    shoes_count?: number;
    created_at: string;
    updated_at: string;
}

export interface Shoe {
    id: number;
    category_id: number;
    name: string;
    slug: string;
    brand: string;
    sku: string;
    price: string;
    compare_at_price: string | null;
    stock: number;
    sizes: string;
    color: string;
    image_url: string | null;
    description: string;
    is_featured: boolean;
    is_published: boolean;
    created_at: string;
    updated_at: string;
    category?: Category;
}

export interface ShoeComment {
    id: number;
    shoe_id: number;
    user_id: number | null;
    author_name: string;
    rating: number | null;
    body: string;
    has_photo: boolean;
    created_at: string;
    updated_at: string;
}

export interface StoreContent {
    id: number;
    section_key: string;
    badge: string | null;
    title: string;
    subtitle: string | null;
    cta_label: string | null;
    cta_href: string | null;
    image_url: string | null;
    is_active: boolean;
    sort_order: number;
    created_at: string;
    updated_at: string;
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';

export interface OrderItem {
    id: number;
    order_id: number;
    shoe_id: number | null;
    shoe_name: string;
    shoe_brand: string;
    size: string;
    quantity: number;
    unit_price: string;
    subtotal: string;
}

export interface PaymentSetting {
    id: number;
    provider: string;
    merchant_name: string;
    account_label: string | null;
    instructions: string | null;
    is_active: boolean;
    has_qr_image: boolean;
    created_at: string;
    updated_at: string;
}

export interface Order {
    id: number;
    order_number: string;
    user_id: number | null;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    shipping_address: string;
    notes: string | null;
    payment_method: string;
    has_payment_proof: boolean;
    paid_at: string | null;
    status: OrderStatus;
    total_amount: string;
    created_at: string;
    updated_at: string;
    items?: OrderItem[];
}

export interface CartItemView {
    shoe: Shoe;
    size: string;
    quantity: number;
    subtotal: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

export interface SharedProps {
    [key: string]: unknown;
    name: string;
    status: string | null;
    cartCount: number;
    auth: {
        user: User | null;
    };
}
