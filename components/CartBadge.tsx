import React from 'react';
import { View, Text } from 'react-native';

export const CartBadge = ({ count }: { count: number }) => {
    if (count === 0) return null;
    return (
        <View className="absolute -top-1 -right-1 bg-red-500 rounded-full w-5 h-5 items-center justify-center z-10">
            <Text className="text-white text-xs font-bold">
                {count > 99 ? '99+' : count}
            </Text>
        </View>
    );
};