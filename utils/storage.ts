import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem, Order, User } from '../types';

const KEYS = {
    CART: '@shopapp_cart',
    ORDERS: '@shopapp_orders',
    USER: '@shopapp_user',
};

// ─── Cart ─────────────────────────────────────────────────────────────────────
export const saveCart = async (items: CartItem[]): Promise<void> => {
    await AsyncStorage.setItem(KEYS.CART, JSON.stringify(items));
};

export const loadCart = async (): Promise<CartItem[]> => {
    const data = await AsyncStorage.getItem(KEYS.CART);
    return data ? JSON.parse(data) : [];
};

// ─── Orders ───────────────────────────────────────────────────────────────────
export const saveOrder = async (order: Order): Promise<void> => {
    const existing = await loadOrders();
    const updated = [order, ...existing];
    await AsyncStorage.setItem(KEYS.ORDERS, JSON.stringify(updated));
};

export const loadOrders = async (): Promise<Order[]> => {
    const data = await AsyncStorage.getItem(KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const saveUser = async (user: User): Promise<void> => {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
};

export const loadUser = async (): Promise<User | null> => {
    const data = await AsyncStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
};

export const removeUser = async (): Promise<void> => {
    await AsyncStorage.removeItem(KEYS.USER);
};

// ─── Registered users list (mock "database") ─────────────────────────────────
export const saveRegisteredUsers = async (users: (User & { password: string })[]): Promise<void> => {
    await AsyncStorage.setItem('@shopapp_users', JSON.stringify(users));
};

export const loadRegisteredUsers = async (): Promise<(User & { password: string })[]> => {
    const data = await AsyncStorage.getItem('@shopapp_users');
    return data ? JSON.parse(data) : [];
};