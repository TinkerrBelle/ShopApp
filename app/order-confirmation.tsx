import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Platform,
    StatusBar,
    ScrollView,
    BackHandler,
    ImageSourcePropType, Image,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { loadOrders } from '../utils/storage';
import { Order } from '../types';

const InfoRow = ({
                     img,
                     label,
                     value,
                 }: {
    img: ImageSourcePropType;
    label: string;
    value: string;
}) => (
    <View style={styles.infoRow}>
        <View style={styles.infoEmoji}>
            <Image source={img} />
        </View>
        <View style={styles.infoTextContainer}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
    </View>
);

export default function OrderConfirmationScreen() {
    const { orderId } = useLocalSearchParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);

    useEffect(() => {
        loadOrders().then(orders => {
            const found = orders.find(o => o.id === orderId);
            if (found) setOrder(found);
        });
    }, [orderId]);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                router.replace('/(tabs)');
                return true;
            }
        );
        return () => backHandler.remove();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar
                barStyle="dark-content"
                backgroundColor="transparent"
                translucent={Platform.OS === 'android'}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Success Header */}
                <View style={styles.topSection}>
                    <View style={styles.checkCircle}>
                        {/* ✅ Replace with success illustration — 80x80 */}
                        <Text style={styles.checkEmoji}>✓</Text>
                    </View>
                    <Text style={styles.successTitle}>Order Placed!</Text>
                    <Text style={styles.successSubtitle}>
                        Thank you for your purchase. Your order has been confirmed and is
                        being prepared.
                    </Text>
                </View>

                {/* Order Details */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Order Details</Text>
                    <InfoRow img={require('../assets/order.png')} label="Order Number" value={order?.id ?? orderId ?? '—'} />
                    <View style={styles.rowDivider} />
                    <InfoRow img={require('../assets/calender.png')} label="Order Date" value={order?.date ?? '—'} />
                    <View style={styles.rowDivider} />
                    <InfoRow
                        img={require('../assets/delivery.png')}
                        label="Estimated Delivery"
                        value={order?.estimatedDelivery ?? '—'}
                    />
                    <View style={styles.rowDivider} />
                    <InfoRow
                        img={require('../assets/cart-one.png')}
                        label="Status"
                        value={order?.status ?? 'Being Prepared'}
                    />
                    <View style={styles.rowDivider} />
                    <InfoRow
                        img={require('../assets/order.png')}
                        label="Total Paid"
                        value={order ? `$${order.grandTotal.toFixed(2)}` : '—'}
                    />
                    <View style={styles.rowDivider} />
                    <InfoRow
                        img={require('../assets/location.png')}
                        label="Delivery Address"
                        value={order ? `${order.address}, ${order.city}` : '—'}
                    />
                </View>

                {/* Items Summary */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>
                        Items ({order?.items.length ?? 0})
                    </Text>
                    {order?.items.map(item => (
                        <View key={item.product.id} style={styles.itemRow}>
                            <Text style={styles.itemName} numberOfLines={1}>
                                {item.product.title}
                            </Text>
                            <Text style={styles.itemQty}>x{item.quantity}</Text>
                            <Text style={styles.itemPrice}>
                                ${(item.product.price * item.quantity).toFixed(2)}
                            </Text>
                        </View>
                    ))}
                    <View style={styles.rowDivider} />
                    <View style={styles.itemRow}>
                        <Text style={styles.totalLabel}>Delivery</Text>
                        <Text
                            style={[
                                styles.itemPrice,
                                order?.deliveryFee === 0 && { color: '#16a34a' },
                            ]}
                        >
                            {order?.deliveryFee === 0
                                ? 'FREE'
                                : `$${order?.deliveryFee.toFixed(2) ?? '—'}`}
                        </Text>
                    </View>
                    <View style={[styles.itemRow, { marginTop: 4 }]}>
                        <Text style={styles.grandTotalLabel}>Grand Total</Text>
                        <Text style={styles.grandTotalValue}>
                            ${order?.grandTotal.toFixed(2) ?? '—'}
                        </Text>
                    </View>
                </View>

                {/* What happens next */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>What happens next?</Text>

                    <View style={styles.stepRow}>
                        <View style={styles.stepBadge}>
                            <Text style={styles.stepNumber}>1</Text>
                        </View>
                        <View style={styles.stepTextContainer}>
                            <Text style={styles.stepTitle}>Order Confirmed</Text>
                            <Text style={styles.stepDesc}>
                                We've received your order and are preparing it
                            </Text>
                        </View>
                    </View>

                    <View style={styles.stepConnector} />

                    <View style={styles.stepRow}>
                        <View style={[styles.stepBadge, styles.stepBadgeInactive]}>
                            <Text style={[styles.stepNumber, styles.stepNumberInactive]}>
                                2
                            </Text>
                        </View>
                        <View style={styles.stepTextContainer}>
                            <Text style={[styles.stepTitle, styles.stepTitleInactive]}>
                                Out for Delivery
                            </Text>
                            <Text style={styles.stepDesc}>Your package is on its way</Text>
                        </View>
                    </View>

                    <View style={styles.stepConnector} />

                    <View style={styles.stepRow}>
                        <View style={[styles.stepBadge, styles.stepBadgeInactive]}>
                            <Text style={[styles.stepNumber, styles.stepNumberInactive]}>
                                3
                            </Text>
                        </View>
                        <View style={styles.stepTextContainer}>
                            <Text style={[styles.stepTitle, styles.stepTitleInactive]}>
                                Delivered
                            </Text>
                            <Text style={styles.stepDesc}>Enjoy your purchase!</Text>
                        </View>
                    </View>
                </View>

                {/* View Orders */}
                <TouchableOpacity
                    onPress={() => router.replace('/(tabs)/orders')}
                    style={styles.secondaryButton}
                    activeOpacity={0.85}
                >
                    <Text style={styles.secondaryButtonText}>View My Orders</Text>
                </TouchableOpacity>

                <View style={{ height: 120 }} />
            </ScrollView>

            {/* Sticky Continue Shopping */}
            <View style={styles.stickyBottom}>
                <TouchableOpacity
                    onPress={() => router.replace('/(tabs)')}
                    style={styles.primaryButton}
                    activeOpacity={0.85}
                >
                    <Text style={styles.primaryButtonText}>Continue Shopping</Text>
                </TouchableOpacity>
            </View>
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
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 20,
    },
    topSection: {
        alignItems: 'center',
        marginBottom: 28,
    },
    checkCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#FE6601',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        shadowColor: '#FE6601',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 10,
    },
    checkEmoji: {
        fontSize: 48,
        color: 'white',
        fontWeight: 'bold',
    },
    successTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 10,
    },
    successSubtitle: {
        fontSize: 14,
        color: '#6b7280',
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: 16,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 18,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
    },
    infoEmoji: {
        fontSize: 18,
        marginRight: 14,
        width: 28,
        textAlign: 'center',
    },
    infoTextContainer: { flex: 1 },
    infoLabel: { fontSize: 12, color: '#9ca3af', marginBottom: 2 },
    infoValue: { fontSize: 14, fontWeight: '600', color: '#111827' },
    rowDivider: { height: 1, backgroundColor: '#f3f4f6' },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
    },
    itemName: { flex: 1, fontSize: 13, color: '#374151' },
    itemQty: { fontSize: 13, color: '#6b7280', marginHorizontal: 8 },
    itemPrice: { fontSize: 13, fontWeight: '600', color: '#111827' },
    totalLabel: { flex: 1, fontSize: 13, color: '#6b7280' },
    grandTotalLabel: {
        flex: 1,
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
    },
    grandTotalValue: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#FE6601',
    },
    stepRow: { flexDirection: 'row', alignItems: 'flex-start' },
    stepBadge: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#FE6601',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
        marginTop: 2,
    },
    stepBadgeInactive: { backgroundColor: '#e5e7eb' },
    stepNumber: { color: 'white', fontSize: 13, fontWeight: 'bold' },
    stepNumberInactive: { color: '#9ca3af' },
    stepConnector: {
        width: 2,
        height: 20,
        backgroundColor: '#e5e7eb',
        marginLeft: 15,
        marginVertical: 4,
    },
    stepTextContainer: { flex: 1, paddingBottom: 4 },
    stepTitle: { fontSize: 14, fontWeight: '600', color: '#111827' },
    stepTitleInactive: { color: '#9ca3af' },
    stepDesc: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
    secondaryButton: {
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#FE6601',
        marginBottom: 12,
    },
    secondaryButtonText: {
        color: '#FE6601',
        fontSize: 15,
        fontWeight: '700',
    },
    stickyBottom: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'white',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 36 : 16,
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 10,
    },
    primaryButton: {
        backgroundColor: '#FE6601',
        borderRadius: 16,
        paddingVertical: 15,
        alignItems: 'center',
    },
    primaryButtonText: { color: 'white', fontSize: 16, fontWeight: '700' },
});