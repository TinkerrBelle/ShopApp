export interface Product {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
    rating: {
        rate: number;
        count: number;
    };
}

export interface CartItem {
    product: Product;
    quantity: number;
}

export interface Order {
    id: string;
    items: CartItem[];
    total: number;
    deliveryFee: number;
    grandTotal: number;
    date: string;
    estimatedDelivery: string;
    status: 'Being Prepared' | 'Out for Delivery' | 'Delivered';
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
}

export interface User {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    createdAt: string;
}

export type CartAction =
    | { type: 'ADD_ITEM'; payload: Product }
    | { type: 'REMOVE_ITEM'; payload: number }
    | { type: 'UPDATE_QUANTITY'; payload: { id: number; quantity: number } }
    | { type: 'CLEAR_CART' }
    | { type: 'LOAD_CART'; payload: CartItem[] };