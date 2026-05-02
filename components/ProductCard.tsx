import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Product } from '../types';

interface ProductCardProps {
    product: Product;
}

// Simple star rating display
const StarRating = ({ rate }: { rate: number }) => {
    return (
        <View className="flex-row items-center mt-1">
            {[1, 2, 3, 4, 5].map(star => (
                <Text
                    key={star}
                    className="text-xs mr-0.5"
                    style={{ color: star <= Math.round(rate) ? '#f59e0b' : '#d1d5db' }}
                >
                    ★
                </Text>
            ))}
            <Text className="text-xs text-gray-400 ml-1">{rate}</Text>
        </View>
    );
};

export const ProductCard = ({ product }: ProductCardProps) => {
    return (
        <TouchableOpacity
            className="flex-1 m-2 bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100"
            onPress={() => router.push(`/product/${product.id}`)}
            activeOpacity={0.85}
        >
            {/* Product Image */}
            <View className="bg-gray-50 items-center justify-center p-4" style={{ height: 160 }}>
                <Image
                    source={{ uri: product.image }}
                    className="w-full h-full"
                    resizeMode="contain"
                    // 🖼️ The image comes from fakestoreapi.com automatically
                    // If you want a placeholder while loading, add defaultSource prop:
                    // defaultSource={require('../assets/placeholder.png')}
                    // 📌 Create a placeholder.png (light gray box) in assets/ folder
                />
            </View>

            {/* Card Body */}
            <View className="p-3">
                {/* Category badge */}
                <View className="self-start bg-50 rounded-full px-2 py-0.5 mb-1"  style={{ backgroundColor: '#FFF5EE' }}>
                    <Text className="text-xs text-700 capitalize font-medium"  style={{ color: '#FE6601' }}>
                        {product.category}
                    </Text>
                </View>

                {/* Title */}
                <Text
                    className="text-sm font-semibold text-gray-800 leading-4"
                    numberOfLines={2}
                >
                    {product.title}
                </Text>

                {/* Rating */}
                <StarRating rate={product.rating.rate} />

                {/* Price */}
                <Text className="text-base font-bold text-900 mt-2" style={{ color: '#FE6601' }}>
                    ${product.price.toFixed(2)}
                </Text>
            </View>
        </TouchableOpacity>
    );
};