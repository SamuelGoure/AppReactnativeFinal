import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { RestaurantCard } from "@/components/restaurant-card";
import { AppColors } from "@/constants/theme";
import { restaurantAPI } from "@/services/api";
import { storage, STORAGE_KEYS } from "@/services/storage";
import { Restaurant, SearchFilters } from "@/types";
import { Clock, Filter, Search, X } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocale } from "@/contexts/locale-context";
import { useAppTheme } from "@/contexts/theme-context";

const DEBOUNCE_MS = 300;
const MAX_HISTORY = 8;

export default function SearchScreen() {
    const router = useRouter();
    const { t } = useLocale();
    const { isDark } = useAppTheme();
    const styles = useMemo(() => makeStyles(isDark), [isDark]);

    const [query, setQuery] = useState('');
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [filters, setFilters] = useState<SearchFilters>({});
    const [showFilters, setShowFilters] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState<string[]>([]);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);
    const [hasSearched, setHasSearched] = useState(false);
    const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        restaurantAPI.getCategories().then(setCategories);
        loadRestaurants('', {});
        loadHistory();
    }, []);

    const loadHistory = async () => {
        const saved = await storage.getItem<string[]>(STORAGE_KEYS.RECENT_SEARCHES);
        setRecentSearches(saved ?? []);
    };

    const saveToHistory = async (term: string) => {
        const trimmed = term.trim();
        if (!trimmed || trimmed.length < 2) return;
        setRecentSearches(prev => {
            const updated = [trimmed, ...prev.filter(s => s !== trimmed)].slice(0, MAX_HISTORY);
            storage.setItem(STORAGE_KEYS.RECENT_SEARCHES, updated);
            return updated;
        });
    };

    const removeFromHistory = async (term: string) => {
        setRecentSearches(prev => {
            const updated = prev.filter(s => s !== term);
            storage.setItem(STORAGE_KEYS.RECENT_SEARCHES, updated);
            return updated;
        });
    };

    const clearHistory = () => {
        setRecentSearches([]);
        storage.setItem(STORAGE_KEYS.RECENT_SEARCHES, []);
    };

    const handleQueryChange = (text: string) => {
        setQuery(text);
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            if (text.trim().length > 0) {
                setHasSearched(true);
                loadRestaurants(text, filters);
                saveToHistory(text);
            } else {
                setHasSearched(false);
                loadRestaurants('', filters);
            }
        }, DEBOUNCE_MS);
    };

    const handleHistorySelect = (term: string) => {
        setQuery(term);
        setHasSearched(true);
        loadRestaurants(term, filters);
    };

    const handleFilterChange = (cuisine: string) => {
        const newFilters: SearchFilters = {
            ...filters,
            cuisine: filters.cuisine === cuisine ? undefined : cuisine,
        };
        setFilters(newFilters);
        loadRestaurants(query, newFilters);
    };

    const clearQuery = () => {
        setQuery('');
        setHasSearched(false);
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        loadRestaurants('', filters);
    };

    const loadRestaurants = useCallback(async (q: string, f: SearchFilters) => {
        setIsLoading(true);
        try {
            const data = q
                ? await restaurantAPI.searchRestaurants(q)
                : await restaurantAPI.getRestaurants(f);
            setRestaurants(data);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const showHistory = !query && recentSearches.length > 0 && !hasSearched;

    const ListEmpty = () => {
        if (isLoading) {
            return (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={AppColors.primary} />
                </View>
            );
        }
        if (!hasSearched) return null;
        return (
            <View style={styles.centered}>
                <Text style={styles.emptyTitle}>Aucun résultat</Text>
                <Text style={styles.emptySubtitle}>
                    {query ? `Aucun restaurant pour "${query}"` : 'Aucun restaurant disponible'}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Search bar */}
            <View style={styles.header}>
                <View style={styles.searchContainer}>
                    <Search size={20} color="#999" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder={t('search.placeholder')}
                        placeholderTextColor={isDark ? '#666' : '#999'}
                        value={query}
                        onChangeText={handleQueryChange}
                        autoCorrect={false}
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={clearQuery} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <X size={18} color="#999" />
                        </TouchableOpacity>
                    )}
                </View>
                <TouchableOpacity
                    style={[styles.filterButton, showFilters && styles.filterButtonActive]}
                    onPress={() => setShowFilters(!showFilters)}
                >
                    <Filter size={22} color={showFilters ? '#fff' : (isDark ? '#f1f1f1' : AppColors.textPrimary)} />
                </TouchableOpacity>
            </View>

            {/* Filter chips */}
            {showFilters && (
                <View style={styles.filtersRow}>
                    <FlatList
                        horizontal
                        data={categories}
                        keyExtractor={(item) => item}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipsContent}
                        renderItem={({ item }) => {
                            const isActive = filters.cuisine === item;
                            return (
                                <TouchableOpacity
                                    style={[styles.chip, isActive && styles.chipActive]}
                                    onPress={() => handleFilterChange(item)}
                                >
                                    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                                        {item}
                                    </Text>
                                </TouchableOpacity>
                            );
                        }}
                    />
                </View>
            )}

            {/* Recent searches */}
            {showHistory && (
                <View style={styles.historySection}>
                    <View style={styles.historyHeader}>
                        <Text style={styles.historyTitle}>{t('search.recent')}</Text>
                        <TouchableOpacity onPress={clearHistory}>
                            <Text style={styles.clearAll}>{t('search.clear_all')}</Text>
                        </TouchableOpacity>
                    </View>
                    {recentSearches.map((term) => (
                        <View key={term} style={styles.historyItem}>
                            <TouchableOpacity
                                style={styles.historyItemContent}
                                onPress={() => handleHistorySelect(term)}
                            >
                                <Clock size={14} color={AppColors.textSecondary} />
                                <Text style={styles.historyItemText}>{term}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => removeFromHistory(term)}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                                <X size={14} color="#ccc" />
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            )}

            {/* Results count */}
            {!isLoading && hasSearched && (
                <Text style={styles.resultsText}>
                    {restaurants.length} {restaurants.length > 1 ? 'restaurants' : 'restaurant'} trouvé{restaurants.length > 1 ? 's' : ''}
                </Text>
            )}

            {/* Results list */}
            <FlatList
                data={showHistory ? [] : restaurants}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <RestaurantCard
                        restaurant={item}
                        onPress={() => router.push(`/restaurant/${item.id}`)}
                    />
                )}
                ListEmptyComponent={ListEmpty}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}

const makeStyles = (isDark: boolean) => StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#111' : '#fff' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: isDark ? '#333' : '#f0f0f0',
        backgroundColor: isDark ? '#111' : '#fff',
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: isDark ? '#2a2a2a' : '#f5f5f5',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 24,
    },
    searchInput: { flex: 1, fontSize: 15, color: isDark ? '#f1f1f1' : '#111' },
    filterButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: isDark ? '#2a2a2a' : '#f5f5f5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterButtonActive: { backgroundColor: AppColors.primary },
    filtersRow: {
        borderBottomWidth: 1,
        borderBottomColor: isDark ? '#333' : '#f0f0f0',
        backgroundColor: isDark ? '#111' : '#fff',
    },
    chipsContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: isDark ? '#2a2a2a' : '#f5f5f5',
        borderWidth: 1,
        borderColor: isDark ? '#444' : '#e0e0e0',
        marginRight: 8,
    },
    chipActive: { backgroundColor: AppColors.primary, borderColor: AppColors.primary },
    chipText: { fontSize: 14, color: isDark ? '#bbb' : '#555', fontWeight: '500' },
    chipTextActive: { color: '#fff', fontWeight: '600' },
    historySection: {
        paddingHorizontal: 16,
        paddingTop: 12,
        borderBottomWidth: 1,
        borderBottomColor: isDark ? '#333' : '#f0f0f0',
        paddingBottom: 8,
        backgroundColor: isDark ? '#111' : '#fff',
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    historyTitle: { fontSize: 13, fontWeight: '700', color: isDark ? '#888' : AppColors.textSecondary },
    clearAll: { fontSize: 12, color: AppColors.primary, fontWeight: '500' },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    historyItemContent: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
    historyItemText: { fontSize: 14, color: isDark ? '#f1f1f1' : AppColors.textPrimary },
    resultsText: {
        fontSize: 13,
        color: isDark ? '#888' : '#888',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
    listContent: { padding: 16, paddingTop: 8, flexGrow: 1 },
    centered: { paddingVertical: 80, alignItems: 'center', gap: 8 },
    emptyTitle: { fontSize: 16, fontWeight: '600', color: isDark ? '#eee' : '#444' },
    emptySubtitle: { fontSize: 14, color: isDark ? '#888' : '#999' },
});
