import React from 'react';
import { Tabs } from 'expo-router';
import {View, Text, Platform, Image, ImageSourcePropType } from 'react-native';
import { useCart } from '../../context/CartContext';

const TabIcon = ({
                     focused,
                    img
                 }: {
    focused: boolean;
    img: ImageSourcePropType;
}) => (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Image style={{  opacity: focused ? 1 : 0.5 }} source={img} />

    </View>
);

export default function TabLayout() {
    const { totalItems } = useCart();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#ffffff',
                    borderTopColor: '#f3f4f6',
                    borderTopWidth: 1,
                    height: Platform.OS === 'ios' ? 80 : 60,
                    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: '#1e3a5f',
                tabBarInactiveTintColor: '#9ca3af',
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} img={require('../../assets/menu-home.png')} />
                        // 📌 home icon — filled house active, outline inactive
                    ),
                }}
            />
            <Tabs.Screen
                name="cart"
                options={{
                    title: 'Cart',
                    tabBarIcon: ({ focused }) => (
                        <View>
                            <TabIcon focused={focused} img={require('../../assets/menu-cart.png')} />
                            {/* 📌 cart icon — filled active, outline inactive */}
                            {totalItems > 0 && (
                                <View
                                    style={{
                                        position: 'absolute',
                                        top: -4,
                                        right: -8,
                                        backgroundColor: '#ef4444',
                                        borderRadius: 9,
                                        width: 18,
                                        height: 18,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
                                        {totalItems > 99 ? '99+' : totalItems}
                                    </Text>
                                </View>
                            )}
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="orders"
                options={{
                    title: 'Orders',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} img={require('../../assets/menu-orders.png')} />
                        // 📌 receipt/box icon — filled active, outline inactive
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon focused={focused} img={require('../../assets/menu-profile.png')} />
                        // 📌 person icon — filled active, outline inactive
                    ),
                }}
            />
        </Tabs>
    );
}