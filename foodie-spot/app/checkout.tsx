import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, CheckCircle, MapPin, Tag } from 'lucide-react-native';

import { useCart } from '@/contexts/cart-context';
import { orderAPI } from '@/services/api';
import { useToast } from '@/components/toast-provider';
import { AppColors } from '@/constants/theme';
import { CartItem } from '@/types';

const DELIVERY_FEE = 3.50;

const PROMO_CODES: Record<string, { rate: number; label: string }> = {
    'FOODIE30': { rate: 0.30, label: '-30%' },
    'WELCOME10': { rate: 0.10, label: '-10%' },
    'ESTIAM20': { rate: 0.20, label: '-20%' },
};

export default function CheckoutScreen() {
    const { items, restaurantId, restaurantName, totalPrice, clearCart } = useCart();
    const toast = useToast();
    const [address, setAddress] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Promo code
    const [promoInput, setPromoInput] = useState('');
    const [appliedPromo, setAppliedPromo] = useState<{ code: string; rate: number; label: string } | null>(null);

    const discount = appliedPromo ? totalPrice * appliedPromo.rate : 0;
    const total = totalPrice - discount + DELIVERY_FEE;

    const handleApplyPromo = () => {
        const code = promoInput.trim().toUpperCase();
        const promo = PROMO_CODES[code];
        if (promo) {
            setAppliedPromo({ code, ...promo });
            toast.success(`Code ${code} appliqué ! ${promo.label} sur les articles`);
        } else {
            toast.error('Code promo invalide');
        }
    };

    const handleRemovePromo = () => {
        setAppliedPromo(null);
        setPromoInput('');
    };

    const handleConfirm = async () => {
        if (!address.trim()) {
            toast.error("Veuillez saisir une adresse de livraison");
            return;
        }
        if (!restaurantId) {
            toast.error("Aucun restaurant sélectionné");
            return;
        }
        setIsSubmitting(true);
        try {
            const order = await orderAPI.createOrder({
                restaurantId,
                restaurantName,
                items,
                deliveryAddress: address.trim(),
                deliveryFee: DELIVERY_FEE,
                total,
            });
            clearCart();
            toast.success('Commande confirmée !');
            router.replace(`/tracking/${order.id}`);
        } catch {
            toast.error('Impossible de passer la commande. Réessayez.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderItem = ({ item }: { item: CartItem }) => (
        <View style={styles.orderItem}>
            <Text style={styles.orderItemQty}>{item.quantity}×</Text>
            <Text style={styles.orderItemName} numberOfLines={1}>{item.dish.name}</Text>
            <Text style={styles.orderItemPrice}>{(item.dish.price * item.quantity).toFixed(2)} €</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={AppColors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Finaliser la commande</Text>
                <View style={{ width: 40 }} />
            </View>

            <FlatList
                data={items}
                keyExtractor={(item) => item.dish.id}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={(
                    <>
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Restaurant</Text>
                            <Text style={styles.restaurantName}>{restaurantName}</Text>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Votre commande</Text>
                        </View>
                    </>
                )}
                ListFooterComponent={(
                    <>
                        {/* Delivery address */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Adresse de livraison</Text>
                            <View style={styles.inputRow}>
                                <MapPin size={18} color={AppColors.textSecondary} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Entrez votre adresse complète..."
                                    placeholderTextColor="#9ca3af"
                                    value={address}
                                    onChangeText={setAddress}
                                    multiline
                                />
                            </View>
                        </View>

                        {/* Promo code */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Code promo</Text>
                            {appliedPromo ? (
                                <View style={styles.appliedPromo}>
                                    <CheckCircle size={18} color={AppColors.success} />
                                    <Text style={styles.appliedPromoText}>
                                        {appliedPromo.code} — {appliedPromo.label}
                                    </Text>
                                    <TouchableOpacity onPress={handleRemovePromo}>
                                        <Text style={styles.removePromo}>Retirer</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <View style={styles.promoRow}>
                                    <View style={styles.inputRow}>
                                        <Tag size={18} color={AppColors.textSecondary} />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="FOODIE30, WELCOME10..."
                                            placeholderTextColor="#9ca3af"
                                            value={promoInput}
                                            onChangeText={setPromoInput}
                                            autoCapitalize="characters"
                                        />
                                    </View>
                                    <TouchableOpacity
                                        style={[styles.applyBtn, !promoInput.trim() && styles.applyBtnDisabled]}
                                        onPress={handleApplyPromo}
                                        disabled={!promoInput.trim()}
                                    >
                                        <Text style={styles.applyBtnText}>Appliquer</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>

                        {/* Summary */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Récapitulatif</Text>
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>Sous-total</Text>
                                <Text style={styles.summaryValue}>{totalPrice.toFixed(2)} €</Text>
                            </View>
                            {appliedPromo && (
                                <View style={styles.summaryRow}>
                                    <Text style={[styles.summaryLabel, { color: AppColors.success }]}>
                                        Réduction ({appliedPromo.label})
                                    </Text>
                                    <Text style={[styles.summaryValue, { color: AppColors.success }]}>
                                        -{discount.toFixed(2)} €
                                    </Text>
                                </View>
                            )}
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>Livraison</Text>
                                <Text style={styles.summaryValue}>{DELIVERY_FEE.toFixed(2)} €</Text>
                            </View>
                            <View style={[styles.summaryRow, styles.totalRow]}>
                                <Text style={styles.totalLabel}>Total</Text>
                                <Text style={styles.totalValue}>{total.toFixed(2)} €</Text>
                            </View>
                        </View>
                    </>
                )}
                contentContainerStyle={styles.listContent}
            />

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.confirmBtn, isSubmitting && styles.confirmBtnDisabled]}
                    onPress={handleConfirm}
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.confirmBtnText}>Confirmer • {total.toFixed(2)} €</Text>
                    }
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
    listContent: { padding: 16, gap: 16 },
    section: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 8 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: AppColors.textSecondary, marginBottom: 4 },
    restaurantName: { fontSize: 16, fontWeight: '600', color: AppColors.textPrimary },
    orderItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
    orderItemQty: { fontSize: 14, fontWeight: '700', color: AppColors.primary, width: 28 },
    orderItemName: { flex: 1, fontSize: 14, color: AppColors.textPrimary },
    orderItemPrice: { fontSize: 14, fontWeight: '600', color: AppColors.textPrimary },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        borderWidth: 1,
        borderColor: AppColors.border,
        borderRadius: 10,
        padding: 12,
    },
    input: { flex: 1, fontSize: 14, color: AppColors.textPrimary, minHeight: 24 },
    promoRow: { gap: 8 },
    applyBtn: {
        backgroundColor: AppColors.primary,
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: 'center',
    },
    applyBtnDisabled: { opacity: 0.5 },
    applyBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    appliedPromo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#F0FDF4',
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: AppColors.success,
    },
    appliedPromoText: { flex: 1, fontSize: 14, fontWeight: '600', color: AppColors.success },
    removePromo: { fontSize: 13, color: AppColors.error, fontWeight: '500' },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
    summaryLabel: { fontSize: 14, color: AppColors.textSecondary },
    summaryValue: { fontSize: 14, color: AppColors.textPrimary },
    totalRow: { paddingTop: 8, borderTopWidth: 1, borderTopColor: AppColors.border },
    totalLabel: { fontSize: 16, fontWeight: '700', color: AppColors.textPrimary },
    totalValue: { fontSize: 16, fontWeight: '700', color: AppColors.primary },
    footer: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    confirmBtn: { backgroundColor: AppColors.primary, borderRadius: 12, padding: 16, alignItems: 'center' },
    confirmBtnDisabled: { opacity: 0.6 },
    confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
