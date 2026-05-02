import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    onClear: () => void;
}

export const SearchBar = ({ value, onChangeText, onClear }: SearchBarProps) => {
    return (
        <View className="flex-row items-center bg-white rounded-2xl px-4 py-3 mx-4 my-2 shadow-sm border border-gray-100">

            {/* 🔍 Replace this Text with an <Image> of a search icon — recommended 20x20 */}
            <Text className="text-gray-400 mr-2">🔍</Text>

            <TextInput
                className="flex-1 text-gray-800 text-sm"
                placeholder="Search products..."
                placeholderTextColor="#9ca3af"
                value={value}
                onChangeText={onChangeText}
                returnKeyType="search"
                autoCorrect={false}
            />

            {value.length > 0 && (
                <TouchableOpacity onPress={onClear} activeOpacity={0.7}>
                    {/* ❌ Replace this Text with an <Image> of a clear/close icon — recommended 18x18 */}
                    <Text className="text-gray-400 ml-2">✕</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};