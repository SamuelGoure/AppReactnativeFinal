import { OrderCard } from "@/components/order-card";
import { orderAPI } from "@/services/api";
import { AppColors } from "@/constants/theme";
import { Order } from "@/types";
import { router } from "expo-router";
import { ShoppingBag } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocale } from "@/contexts/locale-context";
import { useAppTheme } from "@/contexts/theme-context";

type StatusTab = 'all' | 'active' | 'delivered' | 'cancelled';

const ACTIVE_STATUSES: Order['status'][] = ['pending', 'confirmed', 'preparing', 'on-the-way'];

function filterOrders(orders: Order[], tab: StatusTab): Order[] {
    switch (tab) {
        case 'active': return orders.filter(o => ACTIVE_STATUSES.includes(o.status));
        case 'delivered': return orders.filter(o => o.status === 'delivered');
        case 'cancelled': return orders.filter(o => o.status === 'cancelled');
        default: return orders;
    }
}

export default function OrdersScreen() {
    const { t } = useLocale();
    const { isDark } = useAppTheme();
    const styles = useMemo(() => makeStyles(isDark), [isDark]);

    const TABS: { key: StatusTab; label: string }[] = [
        { key: 'all', label: t('orders.tab_all') },
        { key: 'active', label: t('orders.tab_active') },
        { key: 'delivered', label: t('orders.tab_delivered') },
        { key: 'cancelled', label: t('orders.tab_cancelled') },
    ];

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<StatusTab>('all');

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const data = await orderAPI.getOrders();
            setOrders(data);
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadOrders();
        setRefreshing(false);
    };

    const displayed = filterOrders(orders, activeTab);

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
                <ShoppingBag size={64} color={isDark ? '#555' : '#d1d5db'} strokeWidth={1.5} />
                <Text style={styles.emptyTitle}>{t('orders.empty')}</Text>
                <Text style={styles.emptySubtitle}>
                    {activeTab === 'all'
                        ? "Vous n'avez pas encore passé de commande."
                        : 'Aucune commande dans cette catégorie.'}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.title}>{t('orders.title')}</Text>
            </View>

            <View style={styles.tabsRow}>
                {TABS.map((tab) => (
                    <TouchableOpacity
                        key={tab.key}
                        style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                        onPress={() => setActiveTab(tab.key)}
                    >
                        <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={displayed}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <OrderCard
                        order={item}
                        onPress={() => {
                            if (ACTIVE_STATUSES.includes(item.status)) {
                                router.push(`/tracking/${item.id}`);
                            }
                        }}
                    />
                )}
                ListEmptyComponent={ListEmpty}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={AppColors.primary}
                    />
                }
            />
        </SafeAreaView>
    );
}

const makeStyles = (isDark: boolean) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: isDark ? '#111' : '#f9fafb',
    },
    header: {
        padding: 16,
        backgroundColor: isDark ? '#1a1a1a' : '#fff',
        borderBottomWidth: 1,
        borderBottomColor: isDark ? '#333' : '#f0f0f0',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: isDark ? '#f1f1f1' : AppColors.textPrimary,
    },
    tabsRow: {
        flexDirection: 'row',
        backgroundColor: isDark ? '#1a1a1a' : '#fff',
        paddingHorizontal: 16,
        paddingBottom: 12,
        paddingTop: 8,
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: isDark ? '#333' : '#f0f0f0',
    },
    tab: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: isDark ? '#333' : '#f3f4f6',
    },
    tabActive: {
        backgroundColor: AppColors.primary,
    },
    tabText: {
        fontSize: 13,
        color: isDark ? '#bbb' : '#6b7280',
        fontWeight: '500',
    },
    tabTextActive: {
        color: '#fff',
        fontWeight: '600',
    },
    listContent: {
        padding: 16,
        flexGrow: 1,
    },
    centered: {
        paddingVertical: 80,
        alignItems: 'center',
        gap: 12,
    },
    emptyTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: isDark ? '#eee' : '#374151',
    },
    emptySubtitle: {
        fontSize: 14,
        color: isDark ? '#888' : '#9ca3af',
        textAlign: 'center',
        paddingHorizontal: 32,
    },
});
