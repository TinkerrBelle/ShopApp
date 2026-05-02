import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Platform,
    StatusBar,
    TouchableOpacity,
    FlatList, Image,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { loadOrders } from '../../utils/storage';
import { Order } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';

// ─── Order Card ───────────────────────────────────────────────────────────────
const OrderCard = ({ order }: { order: Order }) => {
    const statusColor =
        order.status === 'Delivered'
            ? '#16a34a'
            : order.status === 'Out for Delivery'
                ? '#2563eb'
                : '#f59e0b';

    const statusBg =
        order.status === 'Delivered'
            ? '#f0fdf4'
            : order.status === 'Out for Delivery'
                ? '#eff6ff'
                : '#fef3c7';

    return (
        <TouchableOpacity
            onPress={() => router.push(`/order/${order.id}`)}
            activeOpacity={0.85}
            style={styles.orderCard}
        >
            {/* Top row */}
            <View style={styles.orderCardTop}>
                <Text style={styles.orderId}>{order.id}</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>
                        {order.status}
                    </Text>
                </View>
            </View>

            <View style={styles.orderDivider} />

            {/* Details */}
            <View style={styles.orderDetails}>
                <View style={styles.orderDetailItem}>
                    <View style={styles.orderDetailEmoji}>
                        <Image source={require('../../assets/calender.png')} />
                    </View>
                    <Text style={styles.orderDetailText}>{order.date}</Text>
                </View>
                <View style={styles.orderDetailItem}>
                    <View style={styles.orderDetailEmoji}>
                        <Image source={require('../../assets/cart-one.png')} />
                    </View>
                    <Text style={styles.orderDetailText}>
                        {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                    </Text>
                </View>
                <View style={styles.orderDetailItem}>
                    <View style={styles.orderDetailEmoji}>
                        <Image source={require('../../assets/delivery.png')} />
                    </View>
                    <Text style={styles.orderDetailText}>
                        {order.status === 'Delivered'
                            ? `Delivered by ${order.estimatedDelivery}`
                            : `Est. ${order.estimatedDelivery}`}
                    </Text>
                </View>
            </View>

            {/* Footer */}
            <View style={styles.orderFooter}>
                <Text style={styles.orderTotalLabel}>Grand Total</Text>
                <View style={styles.orderFooterRight}>
                    <Text style={styles.orderTotalValue}>
                        ${order.grandTotal.toFixed(2)}
                    </Text>
                    <Text style={styles.viewDetails}>View Details ›</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

// ─── Tab Button ───────────────────────────────────────────────────────────────
const TabButton = ({
                       label,
                       count,
                       active,
                       onPress,
                   }: {
    label: string;
    count: number;
    active: boolean;
    onPress: () => void;
}) => (
    <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={[styles.tabButton, active && styles.tabButtonActive]}
    >
        <Text style={[styles.tabButtonText, active && styles.tabButtonTextActive]}>
            {label}
        </Text>
        <View style={[styles.tabBadge, active && styles.tabBadgeActive]}>
            <Text style={[styles.tabBadgeText, active && styles.tabBadgeTextActive]}>
                {count}
            </Text>
        </View>
    </TouchableOpacity>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyOrders = ({ label }: { label: string }) => (
    <View style={styles.emptyContainer}>
        <Image style={{ marginBottom: 16  }} source={require('../../assets/no-orders.png')} />
        <Text style={styles.emptyTitle}>No {label} orders</Text>
        <Text style={styles.emptySubtitle}>
            {label === 'active'
                ? 'Place an order and track it here'
                : 'Your completed orders will appear here'}
        </Text>
        {label === 'active' && (
            <TouchableOpacity
                onPress={() => router.push('/(tabs)')}
                style={styles.shopButton}
                activeOpacity={0.85}
            >
                <Text style={styles.shopButtonText}>Start Shopping</Text>
            </TouchableOpacity>
        )}
    </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function OrdersScreen() {
    const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Reload orders every time screen comes into focus
    useFocusEffect(
        useCallback(() => {
            setIsLoading(true);
            loadOrders().then(data => {
                setOrders(data);
                setIsLoading(false);
            });
        }, [])
    );

    const activeOrders = orders.filter(o => o.status !== 'Delivered');
    const completedOrders = orders.filter(o => o.status === 'Delivered');
    const displayedOrders = activeTab === 'active' ? activeOrders : completedOrders;

    if (isLoading) return <LoadingSpinner />;

    return (
        <View style={styles.container}>
            <StatusBar
                barStyle="dark-content"
                backgroundColor="transparent"
                translucent={Platform.OS === 'android'}
            />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Orders</Text>
                <Text style={styles.headerSubtitle}>
                    {orders.length} total {orders.length === 1 ? 'order' : 'orders'}
                </Text>
            </View>

            {/* Tab switcher */}
            <View style={styles.tabContainer}>
                <TabButton
                    label="Active"
                    count={activeOrders.length}
                    active={activeTab === 'active'}
                    onPress={() => setActiveTab('active')}
                />
                <TabButton
                    label="Completed"
                    count={completedOrders.length}
                    active={activeTab === 'completed'}
                    onPress={() => setActiveTab('completed')}
                />
            </View>

            {displayedOrders.length === 0 ? (
                <EmptyOrders label={activeTab} />
            ) : (
                <FlatList
                    data={displayedOrders}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => <OrderCard order={item} />}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
        paddingTop:
            Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 8 : 54,
    },
    header: {
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#FE6601',
    },
    headerSubtitle: {
        fontSize: 13,
        color: '#6b7280',
        marginTop: 2,
    },
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginBottom: 16,
        backgroundColor: '#f3f4f6',
        borderRadius: 14,
        padding: 4,
    },
    tabButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 10,
        gap: 6,
    },
    tabButtonActive: {
        backgroundColor: 'white',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
        elevation: 2,
    },
    tabButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#9ca3af',
    },
    tabButtonTextActive: { color: '#FE6601' },
    tabBadge: {
        backgroundColor: '#e5e7eb',
        borderRadius: 10,
        paddingHorizontal: 7,
        paddingVertical: 1,
    },
    tabBadgeActive: { backgroundColor: '#FE6601' },
    tabBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#9ca3af',
    },
    tabBadgeTextActive: { color: 'white' },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    orderCard: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 16,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    orderCardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    orderId: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
        letterSpacing: 0.5,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    orderDivider: {
        height: 1,
        backgroundColor: '#f3f4f6',
        marginBottom: 12,
    },
    orderDetails: { gap: 6, marginBottom: 12 },
    orderDetailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    orderDetailEmoji: {
        width: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    orderDetailText: {
        fontSize: 13,
        color: '#6b7280',
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f9fafb',
        borderRadius: 12,
        padding: 10,
    },
    orderFooterRight: {
        alignItems: 'flex-end',
    },
    orderTotalLabel: {
        fontSize: 13,
        color: '#6b7280',
        fontWeight: '500',
    },
    orderTotalValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FE6601',
    },
    viewDetails: {
        fontSize: 11,
        color: '#9ca3af',
        marginTop: 2,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    emptyEmoji: { fontSize: 64, marginBottom: 16 },
    emptyTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        textTransform: 'capitalize',
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#9ca3af',
        marginTop: 6,
        textAlign: 'center',
        lineHeight: 22,
    },
    shopButton: {
        marginTop: 24,
        backgroundColor: '#FE6601',
        paddingHorizontal: 32,
        paddingVertical: 13,
        borderRadius: 14,
    },
    shopButtonText: {
        color: 'white',
        fontWeight: '700',
        fontSize: 15,
    },
});