import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';

export const LoadingSpinner = ({ size = 48, color = '#FE6601' }: { size?: number; color?: string }) => {
    const rotation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(rotation, {
                toValue: 1,
                duration: 900,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();
    }, []);

    const rotate = rotation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <View className="flex-1 items-center justify-center bg-gray-50">
            <Animated.View
                style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    borderWidth: 4,
                    borderColor: '#e5e7eb',       // light gray track
                    borderTopColor: color,         // spinning arc color
                    transform: [{ rotate }],
                }}
            />
        </View>
    );
};