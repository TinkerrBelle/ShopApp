import React from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Image,
    Platform,
    StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { useCart } from '../../context/CartContext';
import { CartItem } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';

// ─── Cart Item Row ────────────────────────────────────────────────────────────
const CartItemRow = ({ item }: { item: CartItem }) => {
    const { updateQuantity, removeItem } = useCart();

    return (
        <View
            style={{
                backgroundColor: 'white',
                borderRadius: 16,
                padding: 14,
                marginBottom: 12,
                flexDirection: 'row',
                alignItems: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.06,
                shadowRadius: 4,
                elevation: 2,
            }}
        >
            {/* Product Image */}
            <View
                style={{
                    width: 80,
                    height: 80,
                    backgroundColor: '#f9fafb',
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 6,
                }}
            >
                <Image
                    source={{ uri: item.product.image }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                    // 📌 Add defaultSource={require('../../assets/placeholder.png')}
                />
            </View>

            {/* Info */}
            <View style={{ flex: 1, marginLeft: 12, marginRight: 8 }}>
                <Text
                    style={{ fontSize: 13, fontWeight: '600', color: '#111827', lineHeight: 18 }}
                    numberOfLines={2}
                >
                    {item.product.title}
                </Text>
                <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#FE6601', marginTop: 4 }}>
                    ${(item.product.price * item.quantity).toFixed(2)}
                </Text>
                <Text style={{ fontSize: 11, color: '#9ca3af' }}>
                    ${item.product.price.toFixed(2)} each
                </Text>
            </View>

            {/* Quantity Controls */}
            <View style={{ alignItems: 'center' }}>
                {/* Remove button */}
                <TouchableOpacity
                    onPress={() => removeItem(item.product.id)}
                    activeOpacity={1}
                    style={{ marginBottom: 8, padding: 4 }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    {/* 🗑️ Replace with <Image> trash/delete icon — 18x18 */}
                    {/*<Text style={{ fontSize: 16 }}>🗑️</Text>*/}
                    <Image style={{ width: 18, height: 20.5 }} source={require('../../assets/delete.png')} />

                </TouchableOpacity>

                {/* +/- row */}
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#f3f4f6',
                        borderRadius: 20,
                        paddingHorizontal: 4,
                        paddingVertical: 2,
                    }}
                >
                    <TouchableOpacity
                        onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                        activeOpacity={1}
                        style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: 'white',
                            alignItems: 'center',
                            justifyContent: 'center',
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.08,
                            shadowRadius: 2,
                            elevation: 1,
                        }}
                    >
                        <Text style={{ fontSize: 16, color: '#FE6601', fontWeight: 'bold', lineHeight: 20 }}>−</Text>
                    </TouchableOpacity>

                    <Text
                        style={{
                            marginHorizontal: 10,
                            fontSize: 14,
                            fontWeight: '700',
                            color: '#111827',
                            minWidth: 16,
                            textAlign: 'center',
                        }}
                    >
                        {item.quantity}
                    </Text>

                    <TouchableOpacity
                        onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                        activeOpacity={1}
                        style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: '#FE6601',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Text style={{ fontSize: 16, color: 'white', fontWeight: 'bold', lineHeight: 20 }}>+</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

// ─── Empty Cart ───────────────────────────────────────────────────────────────
const EmptyCart = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Image style={{ width: 100, height: 100, marginBottom: 16  }} source={require('../../assets/cart-empty.png')} />
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#111827' }}>
            Your cart is empty
        </Text>
        <Text style={{ fontSize: 14, color: '#9ca3af', marginTop: 6, textAlign: 'center' }}>
            Looks like you haven't added anything yet
        </Text>
        <TouchableOpacity
            onPress={() => router.push('/(tabs)')}
            style={{
                marginTop: 28,
                backgroundColor: '#FE6601',
                paddingHorizontal: 36,
                paddingVertical: 14,
                borderRadius: 16,
            }}
        >
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>
                Start Shopping
            </Text>
        </TouchableOpacity>
    </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CartScreen() {
    const { state, totalItems, totalPrice, clearCart } = useCart();

    if (!state.isLoaded) return <LoadingSpinner />;

    const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
    const deliveryFee = totalPrice > 50 ? 0 : 4.99;
    const grandTotal = totalPrice + deliveryFee;

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: '#f9fafb',
                paddingTop: Platform.OS === 'android'
                    ? (StatusBar.currentHeight ?? 24) + 8
                    : 54,
            }}
        >
            <StatusBar
                barStyle="dark-content"
                backgroundColor="transparent"
                translucent={Platform.OS === 'android'}
            />

            {/* Header */}
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 16,
                    paddingBottom: 8,
                }}
            >
                <View>
                    <Text style={{ fontSize: 26, fontWeight: 'bold', color: '#FE6601' }}>
                        My Cart
                    </Text>
                    {totalItems > 0 && (
                        <Text style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                            {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </Text>
                    )}
                </View>

                {/* Clear cart button */}
                {totalItems > 0 && (
                    <TouchableOpacity
                        onPress={clearCart}
                        style={{
                            backgroundColor: '#fee2e2',
                            paddingHorizontal: 14,
                            paddingVertical: 8,
                            borderRadius: 12,
                        }}
                    >
                        <Text style={{ color: '#ef4444', fontSize: 13, fontWeight: '600' }}>
                            Clear All
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Empty or List */}
            {state.items.length === 0 ? (
                <EmptyCart />
            ) : (
                <>
                    <FlatList
                        data={state.items}
                        keyExtractor={item => item.product.id.toString()}
                        renderItem={({ item }) => <CartItemRow item={item} />}
                        contentContainerStyle={{
                            paddingHorizontal: 16,
                            paddingTop: 8,
                            paddingBottom: 220,  // space for summary card
                        }}
                        showsVerticalScrollIndicator={false}
                    />

                    {/* Sticky Order Summary */}
                    <View
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            backgroundColor: 'white',
                            borderTopLeftRadius: 24,
                            borderTopRightRadius: 24,
                            padding: 20,
                            paddingBottom: Platform.OS === 'ios' ? 36 : 20,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: -4 },
                            shadowOpacity: 0.08,
                            shadowRadius: 12,
                            elevation: 12,
                        }}
                    >
                        {/* Subtotal row */}
                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                marginBottom: 8,
                            }}
                        >
                            <Text style={{ fontSize: 14, color: '#6b7280' }}>Subtotal</Text>
                            <Text style={{ fontSize: 14, color: '#111827', fontWeight: '500' }}>
                                ${totalPrice.toFixed(2)}
                            </Text>
                        </View>

                        {/* Delivery row */}
                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                marginBottom: 12,
                            }}
                        >
                            <Text style={{ fontSize: 14, color: '#6b7280' }}>Delivery</Text>
                            {deliveryFee === 0 ? (
                                <Text style={{ fontSize: 14, color: '#16a34a', fontWeight: '600' }}>
                                    FREE
                                </Text>
                            ) : (
                                <Text style={{ fontSize: 14, color: '#111827', fontWeight: '500' }}>
                                    ${deliveryFee.toFixed(2)}
                                </Text>
                            )}
                        </View>

                        {/* Free delivery nudge */}
                        {deliveryFee > 0 && (
                            <View
                                style={{
                                    backgroundColor: '#eff6ff',
                                    borderRadius: 10,
                                    padding: 10,
                                    marginBottom: 12,
                                }}
                            >
                                <Text style={{ fontSize: 12, color: '#FE6601', textAlign: 'center' }}>
                                    🚚 Add ${(50 - totalPrice).toFixed(2)} more for free delivery!
                                </Text>
                            </View>
                        )}

                        {/* Divider */}
                        <View
                            style={{
                                height: 1,
                                backgroundColor: '#f3f4f6',
                                marginBottom: 12,
                            }}
                        />

                        {/* Grand Total */}
                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                marginBottom: 16,
                            }}
                        >
                            <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#111827' }}>
                                Total
                            </Text>
                            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FE6601' }}>
                                ${grandTotal.toFixed(2)}
                            </Text>
                        </View>

                        {/* Checkout Button */}
                        <TouchableOpacity
                            onPress={() => router.push('/checkout')}
                            style={{
                                backgroundColor: '#FE6601',
                                borderRadius: 16,
                                paddingVertical: 15,
                                alignItems: 'center',
                            }}
                            activeOpacity={0.85}
                        >
                            <Text style={{ color: 'white', fontSize: 16, fontWeight: '700' }}>
                                Proceed to Checkout
                            </Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </View>
    );
}