import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Platform,
    StatusBar,
    Alert,
    ScrollView,
    ImageSourcePropType, Image,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';

// Get initials from full name
const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

// Menu row component
const MenuRow = ({
                     img,
                     label,
                     value,
                     onPress,
                     danger = false,
                 }: {
    img: ImageSourcePropType;
    label: string;
    value?: string;
    onPress?: () => void;
    danger?: boolean;
}) => (
    <TouchableOpacity
        onPress={onPress}
        activeOpacity={onPress ? 0.7 : 1}
        style={styles.menuRow}
    >
        <View style={styles.menuRowLeft}>
            <View style={styles.menuEmoji}>
                <Image source={img} />
            </View>
            <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>
                {label}
            </Text>
        </View>
        {value ? (
            <Text style={styles.menuValue}>{value}</Text>
        ) : onPress ? (
            <Text style={styles.menuChevron}>›</Text>
        ) : null}
    </TouchableOpacity>
);

export default function ProfileScreen() {
    const { user, isLoaded, logout } = useAuth();
    const { totalItems } = useCart();

    if (!isLoaded) return <LoadingSpinner />;

    // Not logged in
    if (!user) {
        return (
            <View style={styles.container}>
                <StatusBar
                    barStyle="dark-content"
                    backgroundColor="transparent"
                    translucent={Platform.OS === 'android'}
                />
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Profile</Text>
                </View>

                <View style={styles.guestContainer}>
                    {/* 👤 Replace with a guest/profile illustration — 120x120 */}
                    <View style={styles.guestAvatar}>
                        <Text style={styles.guestAvatarText}>?</Text>
                    </View>
                    <Text style={styles.guestTitle}>You're not signed in</Text>
                    <Text style={styles.guestSubtitle}>
                        Sign in to track orders, save your details and checkout faster
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.push('/login')}
                        style={styles.signInButton}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.signInButtonText}>Sign In</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/register')}
                        style={styles.createAccountButton}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.createAccountText}>Create Account</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // Logged in
    const handleLogout = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                    },
                },
            ]
        );
    };

    const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    return (
        <View style={styles.container}>
            <StatusBar
                barStyle="dark-content"
                backgroundColor="transparent"
                translucent={Platform.OS === 'android'}
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 40 }}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Profile</Text>
                </View>

                {/* Avatar + Name Card */}
                <View style={styles.avatarCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{getInitials(user.fullName)}</Text>
                    </View>
                    <View style={styles.avatarInfo}>
                        <Text style={styles.avatarName}>{user.fullName}</Text>
                        <Text style={styles.avatarEmail}>{user.email}</Text>
                        <View style={styles.memberBadge}>
                            <Text style={styles.memberBadgeText}>
                                Member since {memberSince}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Account Info */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Account Details</Text>
                    <MenuRow img={require('../../assets/profile-one.png')} label="Full Name" value={user.fullName} />
                    <View style={styles.menuDivider} />
                    <MenuRow img={require('../../assets/email.png')} label="Email" value={user.email} />
                    <View style={styles.menuDivider} />
                    <MenuRow img={require('../../assets/phone.png')} label="Phone" value={user.phone} />
                </View>

                {/* Activity */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>My Activity</Text>
                    <MenuRow
                        img={require('../../assets/cart-three.png')}
                        label="My Orders"
                        onPress={() => router.push('/(tabs)/orders')}
                    />
                    <View style={styles.menuDivider} />
                    <MenuRow
                        img={require('../../assets/cart-three.png')}
                        label="Cart"
                        value={totalItems > 0 ? `${totalItems} items` : 'Empty'}
                        onPress={() => router.push('/(tabs)/cart')}
                    />
                </View>

                {/* Sign Out */}
                <View style={styles.card}>
                    <MenuRow
                        img={require('../../assets/signout.png')}
                        label="Sign Out"
                        onPress={handleLogout}
                        danger
                    />
                </View>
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
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#FE6601',
    },
    // ─── Guest ──────────────────────────────────────────────────────────────────
    guestContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        marginTop: 40,
    },
    guestAvatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#e5e7eb',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    guestAvatarText: {
        fontSize: 40,
        color: '#9ca3af',
        fontWeight: 'bold',
    },
    guestTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 8,
    },
    guestSubtitle: {
        fontSize: 14,
        color: '#6b7280',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 28,
    },
    signInButton: {
        backgroundColor: '#FE6601',
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 48,
        marginBottom: 12,
        width: '100%',
        alignItems: 'center',
    },
    signInButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    createAccountButton: {
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 48,
        width: '100%',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#FE6601',
    },
    createAccountText: {
        color: '#FE6601',
        fontSize: 16,
        fontWeight: '700',
    },
    // ─── Logged in ───────────────────────────────────────────────────────────────
    avatarCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        marginHorizontal: 16,
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FE6601',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    avatarText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
    avatarInfo: {
        flex: 1,
    },
    avatarName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 2,
    },
    avatarEmail: {
        fontSize: 13,
        color: '#6b7280',
        marginBottom: 6,
    },
    memberBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#FFF5EE',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },
    memberBadgeText: {
        fontSize: 11,
        color: '#FE6601',
        fontWeight: '600',
    },
    card: {
        backgroundColor: 'white',
        marginHorizontal: 16,
        borderRadius: 20,
        padding: 4,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#9ca3af',
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    menuRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    menuRowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    menuEmoji: {
        marginRight: 12,
        width: 24,
        alignItems: 'center'
    },
    menuLabel: {
        fontSize: 15,
        color: '#111827',
        fontWeight: '500',
    },
    menuLabelDanger: {
        color: '#dc2626',
    },
    menuValue: {
        fontSize: 13,
        color: '#9ca3af',
        maxWidth: 160,
        textAlign: 'right',
    },
    menuChevron: {
        fontSize: 20,
        color: '#9ca3af',
    },
    menuDivider: {
        height: 1,
        backgroundColor: '#f3f4f6',
        marginLeft: 52,
    },
});