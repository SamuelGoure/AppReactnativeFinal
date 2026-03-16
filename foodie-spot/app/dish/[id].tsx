import { useEffect, useState } from "react";

import { restaurantAPI } from "@/services/api";
import { useCart } from "@/contexts/cart-context";
import { useToast } from "@/components/toast-provider";
import { Dish } from "@/types";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { ArrowLeft, Minus, Plus, ShoppingCart } from "lucide-react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from "react-native-reanimated";
import { AppColors } from "@/constants/theme";

export default function DishScreen() {
    const { id, restaurantId, restaurantName } = useLocalSearchParams<{
        id: string;
        restaurantId: string;
        restaurantName: string;
    }>();
    const [dish, setDish] = useState<Dish | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [quantity, setQuantity] = useState<number>(1);
    const { addItem, items, restaurantId: cartRestaurantId } = useCart();
    const toast = useToast();
    const btnScale = useSharedValue(1);
    const animatedBtnStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

    useEffect(() => {
        loadDish();
    }, [id, restaurantId]);

    const loadDish = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const dishes = await restaurantAPI.getMenu(restaurantId);
            const foundDish = dishes.find((d) => d.id === id) || null;
            if (!foundDish) setError("Plat introuvable.");
            setDish(foundDish);
        } catch {
            setError("Impossible de charger le plat.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddToCart = () => {
        if (!dish) return;
        btnScale.value = withSequence(withSpring(0.93), withSpring(1));
        const differentRestaurant = cartRestaurantId && cartRestaurantId !== restaurantId && items.length > 0;
        if (differentRestaurant) {
            toast.warning('Votre panier a été vidé pour ce nouveau restaurant');
        }
        addItem(dish, restaurantId, restaurantName ?? '', quantity);
        toast.success(`${dish.name} ajouté au panier`);
        setTimeout(() => router.back(), 300);
    };

    if (isLoading) {
        return (
            <SafeAreaView style={styles.loadingContainer} edges={['top']}>
                <ActivityIndicator size="large" color={AppColors.primary} />
            </SafeAreaView>
        );
    }

    if (error || !dish) {
        return (
            <SafeAreaView style={styles.loadingContainer} edges={['top']}>
                <Text style={styles.errorText}>{error ?? "Plat introuvable."}</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButtonCenter}>
                    <Text style={{ color: AppColors.primary }}>Retour</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.imageWrapper}>
                    <Image source={{ uri: dish.image }} style={styles.image} />
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <ArrowLeft size={24} color="rgba(0,0,0,0.8)" />
                    </TouchableOpacity>
                    {cartCount > 0 && (
                        <TouchableOpacity style={styles.cartButton} onPress={() => router.push('/cart')}>
                            <ShoppingCart size={20} color="#fff" />
                            <View style={styles.cartBadge}>
                                <Text style={styles.cartBadgeText}>{cartCount}</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.content}>
                    <Text style={styles.name}>{dish.name}</Text>
                    <Text style={styles.description}>{dish.description}</Text>

                    {dish.allergens && dish.allergens.length > 0 && (
                        <View style={styles.allergensRow}>
                            <Text style={styles.allergensLabel}>Allergènes : </Text>
                            <Text style={styles.allergensText}>{dish.allergens.join(', ')}</Text>
                        </View>
                    )}

                    <View style={styles.quantity}>
                        <Text style={styles.price}>{dish.price.toFixed(2)} €</Text>
                        <View style={styles.qtyControls}>
                            <TouchableOpacity
                                style={[styles.qtyButton, quantity === 1 && styles.qtyButtonDisabled]}
                                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                                disabled={quantity === 1}>
                                <Minus size={18} color={quantity === 1 ? '#999' : '#fff'} />
                            </TouchableOpacity>
                            <Text style={styles.qtyValue}>{quantity}</Text>
                            <TouchableOpacity style={styles.qtyButton} onPress={() => setQuantity(quantity + 1)}>
                                <Plus size={18} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </View>
                    <Animated.View style={animatedBtnStyle}>
                        <TouchableOpacity style={styles.addButton} onPress={handleAddToCart}>
                            <Text style={styles.addButtonText}>
                                Ajouter au panier • {(dish.price * quantity).toFixed(2)} €
                            </Text>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
    errorText: { fontSize: 16, color: '#666', marginBottom: 12 },
    backButtonCenter: { padding: 12 },
    imageWrapper: { position: 'relative' },
    image: { width: '100%', height: 280 },
    backButton: {
        position: 'absolute',
        top: 16,
        left: 16,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.9)',
        padding: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cartButton: {
        position: 'absolute',
        top: 16,
        right: 16,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: AppColors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cartBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#fff',
        borderRadius: 8,
        minWidth: 16,
        height: 16,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 2,
    },
    cartBadgeText: { fontSize: 10, fontWeight: '700', color: AppColors.primary },
    content: { padding: 16, gap: 12 },
    name: { fontSize: 22, fontWeight: 'bold' },
    description: { color: '#666', lineHeight: 20 },
    allergensRow: { flexDirection: 'row', flexWrap: 'wrap' },
    allergensLabel: { fontSize: 12, color: '#999', fontWeight: '600' },
    allergensText: { fontSize: 12, color: '#999' },
    price: { fontSize: 18, fontWeight: '700', color: AppColors.primary },
    quantity: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    qtyButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AppColors.primary,
    },
    qtyButtonDisabled: { backgroundColor: '#ccc' },
    qtyValue: { fontSize: 16, fontWeight: '700' },
    addButton: {
        backgroundColor: AppColors.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    addButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
