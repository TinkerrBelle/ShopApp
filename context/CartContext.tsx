import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { CartItem, CartAction, Product } from '../types';
import { saveCart, loadCart } from '../utils/storage';

interface CartState {
    items: CartItem[];
    isLoaded: boolean;
}

const cartReducer = (state: CartState, action: CartAction): CartState => {
    switch (action.type) {
        case 'LOAD_CART':
            return { ...state, items: action.payload, isLoaded: true };

        case 'ADD_ITEM': {
            const existing = state.items.find(i => i.product.id === action.payload.id);
            if (existing) {
                return {
                    ...state,
                    items: state.items.map(i =>
                        i.product.id === action.payload.id
                            ? { ...i, quantity: i.quantity + 1 }
                            : i
                    ),
                };
            }
            return {
                ...state,
                items: [...state.items, { product: action.payload, quantity: 1 }],
            };
        }

        case 'REMOVE_ITEM':
            return {
                ...state,
                items: state.items.filter(i => i.product.id !== action.payload),
            };

        case 'UPDATE_QUANTITY':
            if (action.payload.quantity <= 0) {
                return {
                    ...state,
                    items: state.items.filter(i => i.product.id !== action.payload.id),
                };
            }
            return {
                ...state,
                items: state.items.map(i =>
                    i.product.id === action.payload.id
                        ? { ...i, quantity: action.payload.quantity }
                        : i
                ),
            };

        case 'CLEAR_CART':
            return { ...state, items: [] };

        default:
            return state;
    }
};

interface CartContextType {
    state: CartState;
    dispatch: React.Dispatch<CartAction>;
    totalItems: number;
    totalPrice: number;
    addItem: (product: Product) => void;
    removeItem: (id: number) => void;
    updateQuantity: (id: number, quantity: number) => void;
    clearCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(cartReducer, { items: [], isLoaded: false });

    // Load cart from AsyncStorage on mount
    useEffect(() => {
        loadCart().then(items => {
            dispatch({ type: 'LOAD_CART', payload: items });
        });
    }, []);

    // Persist cart whenever items change (but only after initial load)
    useEffect(() => {
        if (state.isLoaded) {
            saveCart(state.items);
        }
    }, [state.items, state.isLoaded]);

    const totalItems = state.items.reduce((sum, i) => sum + i.quantity, 0);
    const totalPrice = state.items.reduce(
        (sum, i) => sum + i.product.price * i.quantity,
        0
    );

    const addItem = (product: Product) => dispatch({ type: 'ADD_ITEM', payload: product });
    const removeItem = (id: number) => dispatch({ type: 'REMOVE_ITEM', payload: id });
    const updateQuantity = (id: number, quantity: number) =>
        dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
    const clearCart = () => dispatch({ type: 'CLEAR_CART' });

    return (
        <CartContext.Provider
            value={{ state, dispatch, totalItems, totalPrice, addItem, removeItem, updateQuantity, clearCart }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    return ctx;
};