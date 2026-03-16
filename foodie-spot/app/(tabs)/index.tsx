import { MapPin, Search } from 'lucide-react-native';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMemo } from 'react';

import { CategoryList } from '@/components/category-list';
import { RestaurantCard } from '@/components/restaurant-card';
import { restaurantAPI } from '@/services/api';
import { locationService } from '@/services/location';
import toastService from '@/services/toast';
import { AppColors } from '@/constants/theme';
import { Restaurant } from '@/types';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/contexts/locale-context';
import { useAppTheme } from '@/contexts/theme-context';

function calcDistance(
    lat1: number, lon1: number,
    lat2: number, lon2: number
): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function HomeScreen() {
    const { t } = useLocale();
    const { isDark } = useAppTheme();
    const styles = useMemo(() => makeStyles(isDark), [isDark]);

    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [location, setLocation] = useState<string>('Localisation...');

    useEffect(() => {
        loadData();
        getCurrentLocation();
    }, []);

    const loadData = async () => {
        try {
            const data = await restaurantAPI.getRestaurants();
            setRestaurants(data);
        } catch {
            toastService.error('Impossible de charger les restaurants');
        } finally {
            setLoading(false);
        }
    };

    const getCurrentLocation = async () => {
        const coords = await locationService.getCurrentLocation();
        if (coords) {
            const address = await locationService.reverseGeoCode(coords);
            if (address) setLocation(address);

            setRestaurants(prev => {
                if (prev.length === 0) return prev;
                return [...prev].sort((a, b) => {
                    if (!a.coordinates || !b.coordinates) return 0;
                    const dA = calcDistance(
                        coords.latitude, coords.longitude,
                        a.coordinates.latitude, a.coordinates.longitude
                    );
                    const dB = calcDistance(
                        coords.latitude, coords.longitude,
                        b.coordinates.latitude, b.coordinates.longitude
                    );
                    return dA - dB;
                });
            });
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        const coords = await locationService.getCurrentLocation();
        if (coords) {
            const address = await locationService.reverseGeoCode(coords);
            if (address) setLocation(address);
        }
        setRefreshing(false);
    };

    const ListHeader = () => (
        <>
            <View style={styles.promoBanner}>
                <Text style={styles.promoLabel}>{t('home.promo_label')}</Text>
                <Text style={styles.promoTitle}>{t('home.promo_title')}</Text>
                <Text style={styles.promoCode}>{t('home.promo_code')}</Text>
            </View>
            <CategoryList />
            <Text style={styles.sectionTitle}>{t('home.nearby')}</Text>
        </>
    );

    const ListEmpty = () => {
        if (loading) {
            return (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={AppColors.primary} />
                </View>
            );
        }
        return (
            <View style={styles.centered}>
                <Text style={styles.emptyText}>{t('home.no_restaurant')}</Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.locationContainer}>
                    <MapPin size={20} color="#fff" />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.locationLabel}>{t('home.delivery_to')}</Text>
                        <Text style={styles.locationText} numberOfLines={1}>{location}</Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.searchBar} onPress={() => router.push('/(tabs)/search')}>
                    <Search size={20} color="#666" />
                    <Text style={styles.searchPlaceholder}>{t('home.search_placeholder')}</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={restaurants}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <RestaurantCard
                        restaurant={item}
                        onPress={() => router.push(`/restaurant/${item.id}`)}
                    />
                )}
                ListHeaderComponent={ListHeader}
                ListEmptyComponent={ListEmpty}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={AppColors.primary} />}
            />
        </SafeAreaView>
    );
}

const makeStyles = (isDark: boolean) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: isDark ? '#111' : '#fff',
    },
    header: {
        backgroundColor: AppColors.primary,
        padding: 16,
        paddingBottom: 20,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    locationLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
    },
    locationText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: isDark ? '#222' : '#fff',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    searchPlaceholder: {
        flex: 1,
        fontSize: 14,
        color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.5)',
    },
    listContent: {
        padding: 16,
        paddingTop: 0,
    },
    promoBanner: {
        marginVertical: 16,
        padding: 16,
        backgroundColor: AppColors.purple,
        borderRadius: 16,
    },
    promoLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: '#fff',
        letterSpacing: 1,
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    promoTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    promoCode: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
        marginTop: 8,
        color: isDark ? '#f1f1f1' : '#111',
    },
    centered: {
        paddingVertical: 60,
        alignItems: 'center',
    },
    emptyText: {
        color: isDark ? '#888' : '#999',
        fontSize: 15,
    },
});
