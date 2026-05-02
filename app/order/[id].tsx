import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Platform,
    StatusBar,
    TouchableOpacity,
    ScrollView,
    Image,
    ImageSourcePropType,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { loadOrders } from '../../utils/storage';
import { Order } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';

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

export default function OrderDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadOrders().then(orders => {
            const found = orders.find(o => o.id === id);
            setOrder(found ?? null);
            setIsLoading(false);
        });
    }, [id]);

    if (isLoading) return <LoadingSpinner />;

    if (!order) {
        return (
            <View style={styles.container}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Text style={styles.backArrow}>←</Text>
                </TouchableOpacity>
                <View style={styles.notFound}>
                    <Text style={styles.notFoundText}>Order not found</Text>
                </View>
            </View>
        );
    }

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
        <View style={styles.container}>
            <StatusBar
                barStyle="dark-content"
                backgroundColor="transparent"
                translucent={Platform.OS === 'android'}
            />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backButton}
                    activeOpacity={0.8}
                >
                    {/* ← Replace with <Image> back icon — 20x20 */}
                    <Image source={require('../../assets/back-arrow.png')} />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>{order.id}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                        <Text style={[styles.statusText, { color: statusColor }]}>
                            {order.status}
                        </Text>
                    </View>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Order Info */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Order Information</Text>
                    <InfoRow img={require('../../assets/calender.png')} label="Order Date" value={order.date} />
                    <View style={styles.divider} />
                    <InfoRow
                        img={require('../../assets/delivery.png')}
                        label={order.status === 'Delivered' ? 'Delivered On' : 'Estimated Delivery'}
                        value={order.estimatedDelivery}
                    />
                    <View style={styles.divider} />
                    <InfoRow img={require('../../assets/location.png')} label="Delivery Address" value={`${order.address}, ${order.city}`} />
                    <View style={styles.divider} />
                    <InfoRow img={require('../../assets/profile.png')} label="Recipient" value={order.name} />
                    <View style={styles.divider} />
                    <InfoRow img={require('../../assets/order.png')} label="Phone" value={order.phone} />
                </View>

                {/* Items */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>
                        Items ({order.items.length})
                    </Text>
                    {order.items.map(item => (
                        <View key={item.product.id} style={styles.itemRow}>
                            <View style={styles.itemImageContainer}>
                                <Image
                                    source={{ uri: item.product.image }}
                                    style={styles.itemImage}
                                    resizeMode="contain"
                                    // 📌 Add defaultSource once you have placeholder.png
                                />
                            </View>
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemName} numberOfLines={2}>
                                    {item.product.title}
                                </Text>
                                <Text style={styles.itemCategory}>
                                    {item.product.category}
                                </Text>
                                <View style={styles.itemPriceRow}>
                                    <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
                                    <Text style={styles.itemPrice}>
                                        ${(item.product.price * item.quantity).toFixed(2)}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Payment Summary */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Payment Summary</Text>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal</Text>
                        <Text style={styles.summaryValue}>${order.total.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Delivery Fee</Text>
                        <Text style={[
                            styles.summaryValue,
                            order.deliveryFee === 0 && { color: '#16a34a' },
                        ]}>
                            {order.deliveryFee === 0 ? 'FREE' : `$${order.deliveryFee.toFixed(2)}`}
                        </Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.summaryRow}>
                        <Text style={styles.grandTotalLabel}>Grand Total</Text>
                        <Text style={styles.grandTotalValue}>
                            ${order.grandTotal.toFixed(2)}
                        </Text>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
        elevation: 2,
    },
    backArrow: { fontSize: 18, color: '#FE6601' },
    headerCenter: { alignItems: 'center' },
    headerTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 4,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    statusText: { fontSize: 12, fontWeight: '600' },
    scrollContent: { paddingHorizontal: 16, paddingTop: 8 },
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
        marginBottom: 14,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
    },
    infoEmoji: {
        marginRight: 7,
        width: 28,
        textAlign: 'center',
    },
    infoTextContainer: { flex: 1 },
    infoLabel: { fontSize: 12, color: '#9ca3af', marginBottom: 2 },
    infoValue: { fontSize: 14, fontWeight: '600', color: '#111827' },
    divider: { height: 1, backgroundColor: '#f3f4f6' },
    itemRow: {
        flexDirection: 'row',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    itemImageContainer: {
        width: 70,
        height: 70,
        backgroundColor: '#f9fafb',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 6,
        marginRight: 12,
    },
    itemImage: { width: '100%', height: '100%' },
    itemInfo: { flex: 1 },
    itemName: {
        fontSize: 13,
        fontWeight: '600',
        color: '#111827',
        lineHeight: 18,
        marginBottom: 2,
    },
    itemCategory: {
        fontSize: 11,
        color: '#9ca3af',
        textTransform: 'capitalize',
        marginBottom: 6,
    },
    itemPriceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemQty: { fontSize: 12, color: '#6b7280' },
    itemPrice: { fontSize: 14, fontWeight: '700', color: '#FE6601' },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    summaryLabel: { fontSize: 14, color: '#6b7280' },
    summaryValue: { fontSize: 14, fontWeight: '500', color: '#111827' },
    grandTotalLabel: { fontSize: 16, fontWeight: '700', color: '#111827' },
    grandTotalValue: { fontSize: 18, fontWeight: 'bold', color: '#FE6601' },
    notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    notFoundText: { fontSize: 16, color: '#6b7280' },
});