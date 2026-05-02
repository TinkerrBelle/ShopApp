import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface ErrorViewProps {
    message?: string;
    onRetry: () => void;
}

export const ErrorView = ({
                              message = 'Something went wrong.',
                              onRetry,
                          }: ErrorViewProps) => {
    return (
        <View className="flex-1 items-center justify-center bg-gray-50 px-8">
            {/* 🚫 Replace this emoji view with a sad/error illustration image */}
            <View className="w-24 h-24 rounded-full bg-red-100 items-center justify-center mb-6">
                <Text className="text-4xl">😕</Text>
                {/* 📌 Place your error illustration here — recommended size 96x96 */}
            </View>

            <Text className="text-xl font-bold text-gray-800 text-center mb-2">
                Oops!
            </Text>
            <Text className="text-sm text-gray-500 text-center mb-8 leading-5">
                {message}
            </Text>

            <TouchableOpacity
                onPress={onRetry}
                className="bg-blue-900 px-10 py-3 rounded-2xl"
                activeOpacity={0.8}
            >
                <Text className="text-white font-semibold text-base">Try Again</Text>
            </TouchableOpacity>
        </View>
    );
};