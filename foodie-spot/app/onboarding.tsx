import { useRef, useState } from 'react';
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';

import { storage, STORAGE_KEYS } from '@/services/storage';
import { AppColors } from '@/constants/theme';

const { width } = Dimensions.get('window');

const SLIDES = [
    {
        id: '1',
        emoji: '🍔',
        title: 'Bienvenue sur FoodieSpot',
        subtitle: 'Commandez vos repas préférés depuis les meilleurs restaurants près de chez vous.',
        bg: AppColors.primary,
    },
    {
        id: '2',
        emoji: '📍',
        title: 'Restaurants à proximité',
        subtitle: 'Trouvez les restaurants les plus proches grâce à la géolocalisation en temps réel.',
        bg: AppColors.purple,
    },
    {
        id: '3',
        emoji: '⚡',
        title: 'Livraison ultra-rapide',
        subtitle: 'Suivez votre commande en temps réel et recevez votre repas en un temps record.',
        bg: AppColors.success,
    },
];

async function completeOnboarding() {
    await storage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
    router.replace('/(tabs)');
}

export default function OnboardingScreen() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);

    const goNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            const next = currentIndex + 1;
            flatListRef.current?.scrollToIndex({ index: next, animated: true });
            setCurrentIndex(next);
        } else {
            completeOnboarding();
        }
    };

    const renderSlide = ({ item }: { item: typeof SLIDES[number] }) => (
        <View style={[styles.slide, { width, backgroundColor: item.bg }]}>
            <Animated.View entering={FadeIn.duration(500)} style={styles.slideContent}>
                <Text style={styles.emoji}>{item.emoji}</Text>
                <Text style={styles.slideTitle}>{item.title}</Text>
                <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
            </Animated.View>
        </View>
    );

    const isLast = currentIndex === SLIDES.length - 1;

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <TouchableOpacity style={styles.skipBtn} onPress={completeOnboarding}>
                <Text style={styles.skipText}>Passer</Text>
            </TouchableOpacity>

            <FlatList
                ref={flatListRef}
                data={SLIDES}
                keyExtractor={(item) => item.id}
                renderItem={renderSlide}
                horizontal
                pagingEnabled
                scrollEnabled={false}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                    const index = Math.round(e.nativeEvent.contentOffset.x / width);
                    setCurrentIndex(index);
                }}
            />

            <View style={styles.footer}>
                {/* Dots */}
                <View style={styles.dots}>
                    {SLIDES.map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.dot,
                                i === currentIndex && styles.dotActive,
                            ]}
                        />
                    ))}
                </View>

                {/* Next / Commencer */}
                <TouchableOpacity style={styles.nextBtn} onPress={goNext}>
                    <Text style={styles.nextBtnText}>
                        {isLast ? 'Commencer' : 'Suivant'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    skipBtn: {
        position: 'absolute',
        top: 56,
        right: 20,
        zIndex: 10,
        padding: 8,
    },
    skipText: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
    slide: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    slideContent: { alignItems: 'center', paddingHorizontal: 40, gap: 20 },
    emoji: { fontSize: 80 },
    slideTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
    },
    slideSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.85)',
        textAlign: 'center',
        lineHeight: 24,
    },
    footer: {
        backgroundColor: '#fff',
        paddingVertical: 24,
        paddingHorizontal: 24,
        gap: 20,
        alignItems: 'center',
    },
    dots: { flexDirection: 'row', gap: 8 },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#d1d5db',
    },
    dotActive: {
        backgroundColor: AppColors.primary,
        width: 24,
    },
    nextBtn: {
        width: '100%',
        backgroundColor: AppColors.primary,
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
    },
    nextBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
