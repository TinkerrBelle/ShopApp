import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Platform,
    StatusBar,
    StyleSheet,
    ActivityIndicator, Image, ImageSourcePropType, KeyboardAvoidingView,
} from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';
import { saveOrder } from '../utils/storage';

// ─── Validation Schema ────────────────────────────────────────────────────────
const checkoutSchema = z.object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().min(10, 'Enter a valid phone number'),
    address: z.string().min(5, 'Enter your delivery address'),
    city: z.string().min(2, 'City is required'),
    cardNumber: z
        .string()
        .length(16, 'Card number must be 16 digits')
        .regex(/^\d+$/, 'Numbers only'),
    expiry: z
        .string()
        .regex(/^\d{2}\/\d{2}$/, 'Use MM/YY format'),
    cvv: z
        .string()
        .length(3, 'CVV must be 3 digits')
        .regex(/^\d+$/, 'Numbers only'),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

// ─── Reusable Field ───────────────────────────────────────────────────────────
const FormField = ({
                       label,
                       placeholder,
                       value,
                       onChangeText,
                       error,
                       keyboardType = 'default',
                       maxLength,
                       secureTextEntry = false,
                   }: {
    label: string;
    placeholder: string;
    value: string;
    onChangeText: (text: string) => void;
    error?: string;
    keyboardType?: any;
    maxLength?: number;
    secureTextEntry?: boolean;
}) => (
    <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
            style={[styles.input, error ? styles.inputError : null]}
            placeholder={placeholder}
            placeholderTextColor="#9ca3af"
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            maxLength={maxLength}
            secureTextEntry={secureTextEntry}
            autoCorrect={false}
            autoCapitalize="none"
        />
        {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
);

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ title, img }: { title: string; img: ImageSourcePropType; }) => (
    <View style={styles.sectionHeader}>
        <Image style={styles.sectionEmoji} source={img} />
        <Text style={styles.sectionTitle}>{title}</Text>
    </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CheckoutScreen() {
    const { state, totalPrice, clearCart } = useCart();
    const { user } = useAuth();
    const [isProcessing, setIsProcessing] = useState(false);

// Auth guard — redirect to login if not signed in
    useEffect(() => {
        if (!user) {
            router.replace('/login');
        }
    }, [user]);

    const deliveryFee = totalPrice > 50 ? 0 : 4.99;
    const grandTotal = totalPrice + deliveryFee;

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<CheckoutFormData>({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            fullName: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            cardNumber: '',
            expiry: '',
            cvv: '',
        },
    });

    const onSubmit = async (data: CheckoutFormData) => {
        setIsProcessing(true);

        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Build and save order
        const deliveryFee = totalPrice > 50 ? 0 : 4.99;
        const grandTotal = totalPrice + deliveryFee;

        const estimatedDate = new Date();
        estimatedDate.setDate(estimatedDate.getDate() + 4);

        const order: Order = {
            id: 'ORD-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
            items: state.items,
            total: totalPrice,
            deliveryFee,
            grandTotal,
            date: new Date().toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
            }),
            estimatedDelivery: estimatedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
            }),
            status: 'Being Prepared',
            name: data.fullName,
            email: data.email,
            phone: data.phone,
            address: data.address,
            city: data.city,
        };

        await saveOrder(order);
        clearCart();
        setIsProcessing(false);
        router.replace({
            pathname: '/order-confirmation',
            params: { orderId: order.id },
        });
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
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
                        <Image source={require('../assets/back-arrow.png')} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Checkout</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    automaticallyAdjustKeyboardInsets={true}
                >
                    {/* Order Summary */}
                    <View style={styles.card}>
                        <SectionHeader title="Order Summary" img={require('../assets/order.png')} />
                        {state.items.map(item => (
                            <View key={item.product.id} style={styles.summaryRow}>
                                <Text style={styles.summaryItemName} numberOfLines={1}>
                                    {item.product.title}
                                </Text>
                                <Text style={styles.summaryItemQty}>x{item.quantity}</Text>
                                <Text style={styles.summaryItemPrice}>
                                    ${(item.product.price * item.quantity).toFixed(2)}
                                </Text>
                            </View>
                        ))}

                        <View style={styles.divider} />

                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal</Text>
                            <Text style={styles.summaryValue}>${totalPrice.toFixed(2)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Delivery</Text>
                            <Text style={[
                                styles.summaryValue,
                                deliveryFee === 0 && styles.freeDelivery,
                            ]}>
                                {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
                            </Text>
                        </View>
                        <View style={[styles.summaryRow, { marginTop: 8 }]}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>${grandTotal.toFixed(2)}</Text>
                        </View>
                    </View>

                    {/* Delivery Info */}
                    <View style={styles.card}>
                        <SectionHeader title="Delivery Information" img={require('../assets/delivery.png')} />

                        <Controller
                            control={control}
                            name="fullName"
                            render={({ field: { onChange, value } }) => (
                                <FormField
                                    label="Full Name"
                                    placeholder="John Doe"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.fullName?.message}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, value } }) => (
                                <FormField
                                    label="Email"
                                    placeholder="john@example.com"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.email?.message}
                                    keyboardType="email-address"
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="phone"
                            render={({ field: { onChange, value } }) => (
                                <FormField
                                    label="Phone Number"
                                    placeholder="08012345678"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.phone?.message}
                                    keyboardType="phone-pad"
                                    maxLength={15}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="address"
                            render={({ field: { onChange, value } }) => (
                                <FormField
                                    label="Delivery Address"
                                    placeholder="123 Main Street"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.address?.message}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="city"
                            render={({ field: { onChange, value } }) => (
                                <FormField
                                    label="City"
                                    placeholder="Lagos"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.city?.message}
                                />
                            )}
                        />
                    </View>

                    {/* Payment Info */}
                    <View style={styles.card}>
                        <SectionHeader title="Payment Details" img={require('../assets/payment.png')} />

                        {/* Mock card notice */}
                        <View style={styles.mockNotice}>
                            <Text style={styles.mockNoticeText}>
                                🔒 This is a demo — no real payment will be made
                            </Text>
                        </View>

                        <Controller
                            control={control}
                            name="cardNumber"
                            render={({ field: { onChange, value } }) => (
                                <FormField
                                    label="Card Number"
                                    placeholder="1234567890123456"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.cardNumber?.message}
                                    keyboardType="number-pad"
                                    maxLength={16}
                                />
                            )}
                        />

                        <View style={styles.row}>
                            <View style={{ flex: 1, marginRight: 8 }}>
                                <Controller
                                    control={control}
                                    name="expiry"
                                    render={({ field: { onChange, value } }) => (
                                        <FormField
                                            label="Expiry"
                                            placeholder="MM/YY"
                                            value={value}
                                            onChangeText={(text) => {
                                                // Auto insert slash
                                                const cleaned = text.replace(/\D/g, '');
                                                if (cleaned.length >= 2) {
                                                    onChange(cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4));
                                                } else {
                                                    onChange(cleaned);
                                                }
                                            }}
                                            error={errors.expiry?.message}
                                            keyboardType="number-pad"
                                            maxLength={5}
                                        />
                                    )}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 8 }}>
                                <Controller
                                    control={control}
                                    name="cvv"
                                    render={({ field: { onChange, value } }) => (
                                        <FormField
                                            label="CVV"
                                            placeholder="123"
                                            value={value}
                                            onChangeText={onChange}
                                            error={errors.cvv?.message}
                                            keyboardType="number-pad"
                                            maxLength={3}
                                            secureTextEntry={true}
                                        />
                                    )}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Place Order Button */}
                    <TouchableOpacity
                        onPress={handleSubmit(onSubmit)}
                        disabled={isProcessing}
                        activeOpacity={0.85}
                        style={[
                            styles.placeOrderButton,
                            isProcessing && styles.placeOrderButtonDisabled,
                        ]}
                    >
                        {isProcessing ? (
                            <View style={styles.processingRow}>
                                <ActivityIndicator color="white" size="small" />
                                <Text style={styles.processingText}>Processing Payment...</Text>
                            </View>
                        ) : (
                            <Text style={styles.placeOrderText}>
                                Place Order · ${grandTotal.toFixed(2)}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <View style={{ height: 40 }} />
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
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
    backArrow: {
        fontSize: 18,
        color: '#FE6601',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    sectionEmoji: {
        marginRight: 8,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
    },
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    summaryItemName: {
        flex: 1,
        fontSize: 13,
        color: '#374151',
    },
    summaryItemQty: {
        fontSize: 13,
        color: '#6b7280',
        marginHorizontal: 8,
    },
    summaryItemPrice: {
        fontSize: 13,
        fontWeight: '600',
        color: '#111827',
    },
    summaryLabel: {
        flex: 1,
        fontSize: 13,
        color: '#6b7280',
    },
    summaryValue: {
        fontSize: 13,
        fontWeight: '500',
        color: '#111827',
    },
    freeDelivery: {
        color: '#16a34a',
        fontWeight: '600',
    },
    totalLabel: {
        flex: 1,
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FE6601',
    },
    divider: {
        height: 1,
        backgroundColor: '#f3f4f6',
        marginVertical: 10,
    },
    fieldContainer: {
        marginBottom: 14,
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 6,
    },
    input: {
        height: 46,
        borderWidth: 1.5,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        paddingHorizontal: 14,
        fontSize: 14,
        color: '#111827',
        backgroundColor: '#fafafa',
    },
    inputError: {
        borderColor: '#ef4444',
        backgroundColor: '#fff5f5',
    },
    errorText: {
        fontSize: 12,
        color: '#ef4444',
        marginTop: 4,
        marginLeft: 2,
    },
    row: {
        flexDirection: 'row',
    },
    mockNotice: {
        backgroundColor: '#f0fdf4',
        borderRadius: 10,
        padding: 10,
        marginBottom: 14,
    },
    mockNoticeText: {
        fontSize: 12,
        color: '#15803d',
        textAlign: 'center',
    },
    placeOrderButton: {
        backgroundColor: '#FE6601',
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 4,
    },
    placeOrderButtonDisabled: {
        backgroundColor: '#93a8c4',
    },
    placeOrderText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    processingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    processingText: {
        color: 'white',
        fontSize: 15,
        fontWeight: '600',
    },
});