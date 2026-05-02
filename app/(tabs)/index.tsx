import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    FlatList,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Platform,
    StatusBar,
    TextInput, Image,
} from 'react-native';
import { useProducts, useCategories } from '../../hooks/useProducts';
import { ProductCard } from '../../components/ProductCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorView } from '../../components/ErrorView';

// Inline SearchBar to fix Android height issue
const SearchBar = ({
                       value,
                       onChangeText,
                       onClear,
                   }: {
    value: string;
    onChangeText: (t: string) => void;
    onClear: () => void;
}) => (
    <View
        style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'white',
            borderRadius: 16,
            paddingHorizontal: 14,
            height: 46,           // fixed height — no more stretching on Android
            marginHorizontal: 16,
            marginVertical: 8,
            borderWidth: 1,
            borderColor: '#f3f4f6',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 2,
        }}
    >
        <Image style={{ marginRight: 8 }} source={require('../../assets/search.png')} />

        <TextInput
            style={{ flex: 1, fontSize: 14, color: '#1f2937', height: 46 }}
            placeholder="Search products..."
            placeholderTextColor="#9ca3af"
            value={value}
            onChangeText={onChangeText}
            returnKeyType="search"
            autoCorrect={false}
        />
        {value.length > 0 && (
            <TouchableOpacity onPress={onClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Image style={{ marginLeft: 8 }} source={require('../../assets/close.png')} />
            </TouchableOpacity>
        )}
    </View>
);

// Category pill with fixed height — no stretching
const CategoryPill = ({
                          label,
                          selected,
                          onPress,
                      }: {
    label: string;
    selected: boolean;
    onPress: () => void;
}) => (
    <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={{
            height: 36,                          // fixed height always
            paddingHorizontal: 16,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: selected ? '#FE6601' : '#e5e7eb',
            backgroundColor: selected ? '#FE6601' : 'white',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 8,
        }}
    >
        <Text
            style={{
                fontSize: 12,
                fontWeight: '600',
                color: selected ? 'white' : '#4b5563',
                textTransform: 'capitalize',
            }}
            numberOfLines={1}
        >
            {label}
        </Text>
    </TouchableOpacity>
);

export default function HomeScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const { data: products, isLoading, error, refetch } = useProducts();
    const { data: categories } = useCategories();

    const filteredProducts = useMemo(() => {
        if (!products) return [];
        return products.filter(p => {
            const matchesSearch = p.title
                .toLowerCase()
                .includes(searchQuery.toLowerCase());
            const matchesCategory =
                !selectedCategory || p.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }, [products, searchQuery, selectedCategory]);

    const onRefresh = async () => {
        setRefreshing(true);
        await refetch();
        setRefreshing(false);
    };

    if (isLoading) return <LoadingSpinner />;
    if (error)
        return (
            <ErrorView
                message="We couldn't load products. Check your connection and try again."
                onRetry={refetch}
            />
        );

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: '#f9fafb',
                paddingTop: Platform.OS === 'android'
                    ? (StatusBar.currentHeight ?? 24) + 8
                    : 54,   // iOS status bar height
            }}
        >
            <StatusBar
                barStyle="dark-content"
                backgroundColor="transparent"
                translucent={Platform.OS === 'android'}
            />

            {/* Header */}
            <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
                <Text style={{ fontSize: 26, fontWeight: 'bold', color: '#FE6601' }}>
                    Shop
                </Text>
                <Text style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                    {filteredProducts.length} products found
                </Text>
            </View>

            {/* Search */}
            <SearchBar
                value={searchQuery}
                onChangeText={setSearchQuery}
                onClear={() => setSearchQuery('')}
            />

            {/* Category Filter */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ flexGrow: 0 }}
                contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingVertical: 6,
                    alignItems: 'center',
                }}
            >
                <CategoryPill
                    label="All"
                    selected={selectedCategory === null}
                    onPress={() => setSelectedCategory(null)}
                />
                {categories?.map(category => (
                    <CategoryPill
                        key={category}
                        label={category}
                        selected={selectedCategory === category}
                        onPress={() =>
                            setSelectedCategory(
                                selectedCategory === category ? null : category
                            )
                        }
                    />
                ))}
            </ScrollView>

            {/* Product Grid or Empty State */}
            {filteredProducts.length === 0 ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
                    <Image style={{ marginBottom: 16 }} source={require('../../assets/no-product.png')} />
                    <Text style={{ fontSize: 18, fontWeight: '600', color: '#374151' }}>
                        No products found
                    </Text>
                    <Text style={{ fontSize: 13, color: '#9ca3af', marginTop: 4 }}>
                        Try a different search or category
                    </Text>
                    <TouchableOpacity
                        onPress={() => {
                            setSearchQuery('');
                            setSelectedCategory(null);
                        }}
                        style={{
                            marginTop: 24,
                            backgroundColor: '#FE6601',
                            paddingHorizontal: 32,
                            paddingVertical: 12,
                            borderRadius: 16,
                        }}
                    >
                        <Text style={{ color: 'white', fontWeight: '600' }}>
                            Clear Filters
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={filteredProducts}
                    keyExtractor={item => item.id.toString()}
                    numColumns={2}
                    renderItem={({ item }) => <ProductCard product={item} />}
                    contentContainerStyle={{ padding: 6, paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#FE6601"
                        />
                    }
                />
            )}
        </View>
    );
}