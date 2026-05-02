import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Platform,
    StatusBar,
    ActivityIndicator,
    ScrollView,
    KeyboardAvoidingView,
    Image,
} from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';

const registerSchema = z
    .object({
        fullName: z.string().min(2, 'Full name is required'),
        email: z.string().email('Enter a valid email'),
        phone: z.string().min(10, 'Enter a valid phone number'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        confirmPassword: z.string(),
    })
    .refine(data => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });

type RegisterFormData = z.infer<typeof registerSchema>;

const FormField = ({
                       label,
                       placeholder,
                       value,
                       onChangeText,
                       error,
                       secureTextEntry = false,
                       keyboardType = 'default',
                   }: {
    label: string;
    placeholder: string;
    value: string;
    onChangeText: (t: string) => void;
    error?: string;
    secureTextEntry?: boolean;
    keyboardType?: any;
}) => (
    <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
            style={[styles.input, error ? styles.inputError : null]}
            placeholder={placeholder}
            placeholderTextColor="#9ca3af"
            value={value}
            onChangeText={onChangeText}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            autoCorrect={false}
            autoCapitalize="none"
        />
        {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
);

export default function RegisterScreen() {
    const { register } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState('');

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            fullName: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
        },
    });

    const onSubmit = async (data: RegisterFormData) => {
        setIsLoading(true);
        setServerError('');
        const error = await register(
            data.fullName,
            data.email,
            data.phone,
            data.password
        );
        setIsLoading(false);
        if (error) {
            setServerError(error);
            return;
        }
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(tabs)');
        }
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

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    automaticallyAdjustKeyboardInsets={true}
                >
                    {/* Back button */}
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.backButton}
                        activeOpacity={0.8}
                    >
                        <Image source={require('../assets/back-arrow.png')} />
                    </TouchableOpacity>

                    {/* Header */}
                    <View style={styles.headerSection}>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>
                            Join us and start shopping today
                        </Text>
                    </View>

                    {/* Form Card */}
                    <View style={styles.card}>
                        {serverError ? (
                            <View style={styles.serverErrorBox}>
                                <Text style={styles.serverErrorText}>{serverError}</Text>
                            </View>
                        ) : null}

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
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="password"
                            render={({ field: { onChange, value } }) => (
                                <FormField
                                    label="Password"
                                    placeholder="••••••••"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.password?.message}
                                    secureTextEntry
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="confirmPassword"
                            render={({ field: { onChange, value } }) => (
                                <FormField
                                    label="Confirm Password"
                                    placeholder="••••••••"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.confirmPassword?.message}
                                    secureTextEntry
                                />
                            )}
                        />

                        <TouchableOpacity
                            onPress={handleSubmit(onSubmit)}
                            disabled={isLoading}
                            activeOpacity={0.85}
                            style={[
                                styles.submitButton,
                                isLoading && styles.submitButtonDisabled,
                            ]}
                        >
                            {isLoading ? (
                                <View style={styles.loadingRow}>
                                    <ActivityIndicator color="white" size="small" />
                                    <Text style={styles.loadingText}>Creating Account...</Text>
                                </View>
                            ) : (
                                <Text style={styles.submitButtonText}>Create Account</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Login link */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <TouchableOpacity
                            onPress={() => router.push('/login')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.footerLink}>Sign In</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
        paddingTop:
            Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 8 : 54,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingBottom: 40,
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
        marginBottom: 24,
    },
    backArrow: {
        fontSize: 18,
        color: '#FE6601',
    },
    headerSection: {
        marginBottom: 28,
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        color: '#6b7280',
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        marginBottom: 20,
    },
    serverErrorBox: {
        backgroundColor: '#fef2f2',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#fecaca',
    },
    serverErrorText: {
        color: '#dc2626',
        fontSize: 13,
        textAlign: 'center',
    },
    fieldContainer: {
        marginBottom: 16,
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
    submitButton: {
        backgroundColor: '#FE6601',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 8,
    },
    submitButtonDisabled: {
        backgroundColor: '#93a8c4',
    },
    submitButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    loadingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    loadingText: {
        color: 'white',
        fontSize: 15,
        fontWeight: '600',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerText: {
        fontSize: 14,
        color: '#6b7280',
    },
    footerLink: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FE6601',
    },
});