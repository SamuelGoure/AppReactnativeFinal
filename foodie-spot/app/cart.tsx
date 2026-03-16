import { useCart } from '@/contexts/cart-context';
import { AppColors } from '@/constants/theme';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react-native';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeOutRight, Layout } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CartItem } from '@/types';

const DELIVERY_FEE = 3.50;

export default function CartScreen() {
    const { items, restaurantName, totalPrice, updateQuantity, totalItems } = useCart();

    const total = totalPrice + (items.length > 0 ? DELIVERY_FEE : 0);

    const renderItem = ({ item }: { item: CartItem }) => (
        <Animated.View
            entering={FadeInDown.springify().damping(14)}
            exiting={FadeOutRight.duration(250)}
            layout={Layout.springify()}
            style={styles.item}
        >
            <Image source={{ uri: item.dish.image }} style={styles.itemImage} contentFit="cover" />
            <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>{item.dish.name}</Text>
                <Text style={styles.itemPrice}>{(item.dish.price * item.quantity).toFixed(2)} €</Text>
            </View>
            <View style={styles.itemControls}>
                <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateQuantity(item.dish.id, item.quantity - 1)}
                >
                    {item.quantity === 1
                        ? <Trash2 size={14} color={AppColors.error} />
                        : <Minus size={14} color={AppColors.textPrimary} />
                    }
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateQuantity(item.dish.id, item.quantity + 1)}
                >
                    <Plus size={14} color={AppColors.textPrimary} />
                </TouchableOpacity>
            </View>
        </Animated.View>
    );

    if (items.length === 0) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <ArrowLeft size={24} color={AppColors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Mon Panier</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.emptyState}>
                    <ShoppingBag size={72} color="#d1d5db" strokeWidth={1.5} />
                    <Text style={styles.emptyTitle}>Panier vide</Text>
                    <Text style={styles.emptySubtitle}>Ajoutez des plats pour commencer</Text>
                    <TouchableOpacity style={styles.browseBtn} onPress={() => router.replace('/(tabs)')}>
                        <Text style={styles.browseBtnText}>Explorer les restaurants</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={AppColors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Mon Panier</Text>
                <View style={{ width: 40 }} />
            </View>

            <Text style={styles.restaurantLabel}>{restaurantName}</Text>

            <FlatList
                data={items}
                keyExtractor={(item) => item.dish.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />

            <View style={styles.summary}>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>
                        Sous-total ({totalItems} article{totalItems > 1 ? 's' : ''})
                    </Text>
                    <Text style={styles.summaryValue}>{totalPrice.toFixed(2)} €</Text>
                </View>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Frais de livraison</Text>
                    <Text style={styles.summaryValue}>{DELIVERY_FEE.toFixed(2)} €</Text>
                </View>
                <View style={[styles.summaryRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>{total.toFixed(2)} €</Text>
                </View>
                <TouchableOpacity
                    style={styles.checkoutBtn}
                    onPress={() => router.push('/checkout')}
                >
                    <Text style={styles.checkoutBtnText}>Commander • {total.toFixed(2)} €</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9fafb' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 18, fontWeight: '700', color: AppColors.textPrimary },
    restaurantLabel: {
        fontSize: 13,
        color: AppColors.textSecondary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    listContent: { padding: 16, gap: 12 },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        gap: 12,
    },
    itemImage: { width: 60, height: 60, borderRadius: 8 },
    itemInfo: { flex: 1 },
    itemName: { fontSize: 14, fontWeight: '600', color: AppColors.textPrimary, marginBottom: 4 },
    itemPrice: { fontSize: 14, fontWeight: '700', color: AppColors.primary },
    itemControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    qtyBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#f3f4f6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyText: { fontSize: 14, fontWeight: '700', minWidth: 20, textAlign: 'center' },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 24,
    },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: AppColors.textPrimary },
    emptySubtitle: { fontSize: 14, color: AppColors.textSecondary, textAlign: 'center' },
    browseBtn: {
        marginTop: 8,
        backgroundColor: AppColors.primary,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 24,
    },
    browseBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
    summary: {
        backgroundColor: '#fff',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        gap: 10,
    },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    summaryLabel: { fontSize: 14, color: AppColors.textSecondary },
    summaryValue: { fontSize: 14, color: AppColors.textPrimary, fontWeight: '500' },
    totalRow: { paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    totalLabel: { fontSize: 16, fontWeight: '700', color: AppColors.textPrimary },
    totalValue: { fontSize: 18, fontWeight: '700', color: AppColors.primary },
    checkoutBtn: {
        backgroundColor: AppColors.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 4,
    },
    checkoutBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
