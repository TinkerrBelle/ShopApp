import React, { useState } from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity,
    Platform,
    StatusBar,
    Animated,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useProduct } from '../../hooks/useProducts';
import { useCart } from '../../context/CartContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorView } from '../../components/ErrorView';

const StarRating = ({ rate, count }: { rate: number; count: number }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
        {[1, 2, 3, 4, 5].map(star => (
            <Text
                key={star}
                style={{
                    fontSize: 18,
                    color: star <= Math.round(rate) ? '#f59e0b' : '#d1d5db',
                    marginRight: 2,
                }}
            >
                ★
            </Text>
        ))}
        <Text style={{ fontSize: 13, color: '#6b7280', marginLeft: 6 }}>
            {rate} ({count} reviews)
        </Text>
    </View>
);

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { data: product, isLoading, error, refetch } = useProduct(Number(id));
    const { addItem, state } = useCart();
    const [addedFeedback, setAddedFeedback] = useState(false);
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    const cartItem = state.items.find(i => i.product.id === Number(id));
    const quantityInCart = cartItem?.quantity ?? 0;

    const handleAddToCart = () => {
        if (!product) return;

        // Bounce animation on button
        Animated.sequence([
            Animated.timing(scaleAnim, {
                toValue: 0.93,
                duration: 80,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 120,
                useNativeDriver: true,
            }),
        ]).start();

        addItem(product);
        setAddedFeedback(true);
        setTimeout(() => setAddedFeedback(false), 1500);
    };

    if (isLoading) return <LoadingSpinner />;
    if (error || !product)
        return (
            <ErrorView
                message="Could not load product details."
                onRetry={refetch}
            />
        );

    return (
        <View style={{ flex: 1, backgroundColor: '#f9fafb' }}>
            <StatusBar
                barStyle="dark-content"
                backgroundColor="transparent"
                translucent={Platform.OS === 'android'}
            />

            {/* Back Button — floating over image */}
            <TouchableOpacity
                onPress={() => router.back()}
                style={{
                    position: 'absolute',
                    top: Platform.OS === 'android'
                        ? (StatusBar.currentHeight ?? 24) + 8
                        : 54,
                    left: 16,
                    zIndex: 10,
                    backgroundColor: 'white',
                    borderRadius: 20,
                    width: 40,
                    height: 40,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    elevation: 4,
                }}
            >
                <Image source={require('../../assets/back-arrow.png')} />
            </TouchableOpacity>

            {/* Cart Button — floating top right */}
            <TouchableOpacity
                onPress={() => router.push('/(tabs)/cart')}
                style={{
                    position: 'absolute',
                    top: Platform.OS === 'android'
                        ? (StatusBar.currentHeight ?? 24) + 8
                        : 54,
                    right: 16,
                    zIndex: 10,
                    backgroundColor: 'white',
                    borderRadius: 20,
                    width: 40,
                    height: 40,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    elevation: 4,
                }}
            >
                <Image style={{ width: 20, height: 20 }} source={require('../../assets/cart.png')} />
                {quantityInCart > 0 && (
                    <View
                        style={{
                            position: 'absolute',
                            top: -2,
                            right: -2,
                            backgroundColor: '#ef4444',
                            borderRadius: 8,
                            width: 16,
                            height: 16,
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Text style={{ color: 'white', fontSize: 9, fontWeight: 'bold' }}>
                            {quantityInCart}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>

            <ScrollView
                showsVerticalScrollIndicator={false}
                bounces={true}
            >
                {/* Product Image */}
                <View
                    style={{
                        backgroundColor: 'white',
                        height: 320,
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 24,
                        paddingTop: Platform.OS === 'android'
                            ? (StatusBar.currentHeight ?? 24) + 56
                            : 100,   // pushes image below the floating back button on iOS
                    }}
                >
                    <Image
                        source={{ uri: product.image }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="contain"
                        // 📌 Add defaultSource={require('../../assets/placeholder.png')}
                        // once you have a placeholder image in your assets folder
                    />
                </View>

                {/* Product Info Card */}
                <View
                    style={{
                        backgroundColor: 'white',
                        marginTop: 8,
                        marginHorizontal: 16,
                        borderRadius: 20,
                        padding: 20,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.06,
                        shadowRadius: 8,
                        elevation: 3,
                    }}
                >
                    {/* Category Badge */}
                    <View
                        style={{
                            alignSelf: 'flex-start',
                            backgroundColor: '#FFF5EE',
                            borderRadius: 20,
                            paddingHorizontal: 12,
                            paddingVertical: 4,
                            marginBottom: 10,
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 12,
                                color: '#FE6601',
                                fontWeight: '600',
                                textTransform: 'capitalize',
                            }}
                        >
                            {product.category}
                        </Text>
                    </View>

                    {/* Title */}
                    <Text
                        style={{
                            fontSize: 18,
                            fontWeight: 'bold',
                            color: '#111827',
                            lineHeight: 26,
                        }}
                    >
                        {product.title}
                    </Text>

                    {/* Rating */}
                    <StarRating rate={product.rating.rate} count={product.rating.count} />

                    {/* Price */}
                    <Text
                        style={{
                            fontSize: 28,
                            fontWeight: 'bold',
                            color: '#FE6601',
                            marginTop: 14,
                        }}
                    >
                        ${product.price.toFixed(2)}
                    </Text>
                </View>

                {/* Description Card */}
                <View
                    style={{
                        backgroundColor: 'white',
                        marginTop: 12,
                        marginHorizontal: 16,
                        borderRadius: 20,
                        padding: 20,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.06,
                        shadowRadius: 8,
                        elevation: 3,
                        marginBottom: 120, // space for the sticky bottom button
                    }}
                >
                    <Text
                        style={{
                            fontSize: 15,
                            fontWeight: '700',
                            color: '#111827',
                            marginBottom: 10,
                        }}
                    >
                        Description
                    </Text>
                    <Text
                        style={{
                            fontSize: 14,
                            color: '#4b5563',
                            lineHeight: 22,
                        }}
                    >
                        {product.description}
                    </Text>
                </View>
            </ScrollView>

            {/* Sticky Bottom — Add to Cart */}
            <View
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    backgroundColor: 'white',
                    paddingHorizontal: 20,
                    paddingTop: 16,
                    paddingBottom: Platform.OS === 'ios' ? 36 : 20,
                    borderTopWidth: 1,
                    borderTopColor: '#f3f4f6',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -3 },
                    shadowOpacity: 0.06,
                    shadowRadius: 8,
                    elevation: 10,
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    {/* Price summary */}
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 12, color: '#9ca3af' }}>Price</Text>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FE6601' }}>
                            ${product.price.toFixed(2)}
                        </Text>
                    </View>

                    {/* Add to Cart Button */}
                    <Animated.View style={{ flex: 2, transform: [{ scale: scaleAnim }] }}>
                        <TouchableOpacity
                            onPress={handleAddToCart}
                            activeOpacity={0.9}
                            style={{
                                backgroundColor: addedFeedback ? '#16a34a' : '#FE6601',
                                borderRadius: 16,
                                paddingVertical: 14,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>
                                {addedFeedback
                                    ? '✓ Added to Cart'
                                    : quantityInCart > 0
                                        ? `Add More (${quantityInCart} in cart)`
                                        : 'Add to Cart'}
                            </Text>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </View>
        </View>
    );
}