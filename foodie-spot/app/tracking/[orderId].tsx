import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft, CheckCircle, Circle, Clock, MapPin, Phone, Truck, User } from 'lucide-react-native';

import { Order } from '@/types';
import { orderAPI } from '@/services/api';
import { AppColors } from '@/constants/theme';

const POLL_INTERVAL = 30_000;

type Step = {
    status: Order['status'];
    label: string;
    description: string;
};

const STEPS: Step[] = [
    { status: 'pending', label: 'Commande reçue', description: 'Votre commande est en attente de confirmation' },
    { status: 'confirmed', label: 'Confirmée', description: 'Le restaurant a accepté votre commande' },
    { status: 'preparing', label: 'En préparation', description: 'Votre repas est en cours de préparation' },
    { status: 'on-the-way', label: 'En chemin', description: 'Votre livreur est en route' },
    { status: 'delivered', label: 'Livrée', description: 'Commande livrée avec succès !' },
];

const STATUS_ORDER: Order['status'][] = ['pending', 'confirmed', 'preparing', 'on-the-way', 'delivered'];

function getStepIndex(status: Order['status']): number {
    return STATUS_ORDER.indexOf(status);
}

export default function TrackingScreen() {
    const { orderId } = useLocalSearchParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        loadOrder();
        intervalRef.current = setInterval(loadOrder, POLL_INTERVAL);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [orderId]);

    const loadOrder = async () => {
        try {
            const data = await orderAPI.getOrderById(orderId);
            setOrder(data);
            if (data?.status === 'delivered' || data?.status === 'cancelled') {
                if (intervalRef.current) clearInterval(intervalRef.current);
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={AppColors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    if (!order) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.centered}>
                    <Text style={styles.errorText}>Commande introuvable</Text>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtnCenter}>
                        <Text style={{ color: AppColors.primary }}>Retour</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const currentStepIndex = getStepIndex(order.status);
    const isCancelled = order.status === 'cancelled';
    const isDelivered = order.status === 'delivered';

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={AppColors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Suivi commande</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Restaurant + Order ID */}
                <View style={styles.card}>
                    <Text style={styles.restaurantName}>{order.restaurantName}</Text>
                    <Text style={styles.orderId}>Commande #{order.id}</Text>
                    {order.estimatedDeliveryTime && !isDelivered && !isCancelled && (
                        <View style={styles.etaRow}>
                            <Clock size={14} color={AppColors.primary} />
                            <Text style={styles.etaText}>
                                Livraison estimée : {new Date(order.estimatedDeliveryTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Timeline */}
                {!isCancelled ? (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Statut de la commande</Text>
                        <View style={styles.timeline}>
                            {STEPS.map((step, index) => {
                                const isDone = index <= currentStepIndex;
                                const isCurrent = index === currentStepIndex;
                                return (
                                    <View key={step.status} style={styles.timelineItem}>
                                        <View style={styles.timelineLeft}>
                                            {isDone
                                                ? <CheckCircle size={22} color={AppColors.primary} fill={AppColors.primary} />
                                                : <Circle size={22} color="#d1d5db" />
                                            }
                                            {index < STEPS.length - 1 && (
                                                <View style={[styles.timelineLine, isDone && index < currentStepIndex && styles.timelineLineDone]} />
                                            )}
                                        </View>
                                        <View style={styles.timelineText}>
                                            <Text style={[styles.stepLabel, isCurrent && styles.stepLabelCurrent]}>
                                                {step.label}
                                            </Text>
                                            {isCurrent && (
                                                <Text style={styles.stepDesc}>{step.description}</Text>
                                            )}
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                ) : (
                    <View style={[styles.card, styles.cancelledCard]}>
                        <Text style={styles.cancelledText}>Cette commande a été annulée</Text>
                    </View>
                )}

                {/* Driver Info */}
                {order.driverInfo && (order.status === 'on-the-way' || order.status === 'delivered') && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Votre livreur</Text>
                        <View style={styles.driverRow}>
                            <View style={styles.driverAvatar}>
                                <User size={24} color="#fff" />
                            </View>
                            <View style={styles.driverInfo}>
                                <Text style={styles.driverName}>{order.driverInfo.name}</Text>
                                <Text style={styles.driverLabel}>Livreur</Text>
                            </View>
                            <TouchableOpacity
                                style={styles.callBtn}
                                onPress={() => Linking.openURL(`tel:${order.driverInfo!.phone}`)}
                            >
                                <Phone size={18} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Delivery Address */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Adresse de livraison</Text>
                    <View style={styles.addressRow}>
                        <MapPin size={16} color={AppColors.primary} />
                        <Text style={styles.addressText}>{order.deliveryAddress}</Text>
                    </View>
                </View>

                {/* Order Items */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Articles commandés</Text>
                    {order.items.map((item, i) => (
                        <View key={i} style={styles.orderItem}>
                            <Text style={styles.orderItemQty}>{item.quantity}×</Text>
                            <Text style={styles.orderItemName}>{item.dish.name}</Text>
                            <Text style={styles.orderItemPrice}>{(item.dish.price * item.quantity).toFixed(2)} €</Text>
                        </View>
                    ))}
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>{order.total.toFixed(2)} €</Text>
                    </View>
                </View>

                {/* Leave review button */}
                {isDelivered && (
                    <TouchableOpacity
                        style={styles.reviewBtn}
                        onPress={() => router.push(`/review/${order.id}`)}
                    >
                        <Text style={styles.reviewBtnText}>Laisser un avis</Text>
                    </TouchableOpacity>
                )}

                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9fafb' },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
    errorText: { fontSize: 16, color: '#666' },
    backBtnCenter: { padding: 12 },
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
    content: { padding: 16, gap: 12 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        gap: 8,
    },
    cancelledCard: { backgroundColor: '#FEF2F2' },
    cancelledText: { color: AppColors.error, fontWeight: '600', textAlign: 'center', fontSize: 15 },
    restaurantName: { fontSize: 18, fontWeight: '700', color: AppColors.textPrimary },
    orderId: { fontSize: 13, color: AppColors.textSecondary },
    etaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    etaText: { fontSize: 14, color: AppColors.primary, fontWeight: '600' },
    cardTitle: { fontSize: 14, fontWeight: '700', color: AppColors.textSecondary, marginBottom: 4 },
    // Timeline
    timeline: { gap: 0 },
    timelineItem: { flexDirection: 'row', gap: 12 },
    timelineLeft: { alignItems: 'center', width: 22 },
    timelineLine: { width: 2, flex: 1, backgroundColor: '#e5e7eb', marginTop: 4, marginBottom: 4, minHeight: 20 },
    timelineLineDone: { backgroundColor: AppColors.primary },
    timelineText: { flex: 1, paddingBottom: 16, paddingTop: 1 },
    stepLabel: { fontSize: 14, fontWeight: '500', color: AppColors.textSecondary },
    stepLabelCurrent: { color: AppColors.textPrimary, fontWeight: '700' },
    stepDesc: { fontSize: 12, color: AppColors.textSecondary, marginTop: 2 },
    // Driver
    driverRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    driverAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: AppColors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    driverInfo: { flex: 1 },
    driverName: { fontSize: 15, fontWeight: '600', color: AppColors.textPrimary },
    driverLabel: { fontSize: 12, color: AppColors.textSecondary },
    callBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: AppColors.success,
        alignItems: 'center',
        justifyContent: 'center',
    },
    // Address
    addressRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
    addressText: { flex: 1, fontSize: 14, color: AppColors.textPrimary, lineHeight: 20 },
    // Items
    orderItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
    orderItemQty: { width: 28, fontSize: 13, fontWeight: '700', color: AppColors.primary },
    orderItemName: { flex: 1, fontSize: 13, color: AppColors.textPrimary },
    orderItemPrice: { fontSize: 13, fontWeight: '600', color: AppColors.textPrimary },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: AppColors.border,
        marginTop: 4,
    },
    totalLabel: { fontSize: 14, fontWeight: '700', color: AppColors.textPrimary },
    totalValue: { fontSize: 14, fontWeight: '700', color: AppColors.primary },
    // Review
    reviewBtn: {
        backgroundColor: AppColors.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    reviewBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
