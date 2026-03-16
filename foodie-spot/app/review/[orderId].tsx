import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Star } from 'lucide-react-native';

import { orderAPI } from '@/services/api';
import { useToast } from '@/components/toast-provider';
import { AppColors } from '@/constants/theme';

export default function ReviewScreen() {
    const { orderId } = useLocalSearchParams<{ orderId: string }>();
    const toast = useToast();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) {
            toast.error('Veuillez sélectionner une note');
            return;
        }
        setIsSubmitting(true);
        try {
            await orderAPI.createReview(orderId, rating, comment.trim());
            toast.success('Merci pour votre avis !');
            router.back();
        } catch {
            toast.error('Impossible d\'envoyer l\'avis. Réessayez.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const labels: Record<number, string> = {
        1: 'Très mauvais',
        2: 'Mauvais',
        3: 'Correct',
        4: 'Bien',
        5: 'Excellent !',
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={AppColors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Laisser un avis</Text>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.content}>
                <Text style={styles.subtitle}>Commande #{orderId}</Text>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Comment était votre expérience ?</Text>
                    <View style={styles.stars}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <TouchableOpacity key={star} onPress={() => setRating(star)}>
                                <Star
                                    size={40}
                                    color={AppColors.star}
                                    fill={star <= rating ? AppColors.star : 'transparent'}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                    {rating > 0 && (
                        <Text style={styles.ratingLabel}>{labels[rating]}</Text>
                    )}
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Commentaire (optionnel)</Text>
                    <TextInput
                        style={styles.commentInput}
                        placeholder="Partagez votre expérience..."
                        placeholderTextColor="#9ca3af"
                        value={comment}
                        onChangeText={setComment}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                    />
                </View>

                <TouchableOpacity
                    style={[styles.submitBtn, (rating === 0 || isSubmitting) && styles.submitBtnDisabled]}
                    onPress={handleSubmit}
                    disabled={rating === 0 || isSubmitting}
                >
                    {isSubmitting
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.submitBtnText}>Envoyer mon avis</Text>
                    }
                </TouchableOpacity>

                <TouchableOpacity style={styles.skipBtn} onPress={() => router.back()}>
                    <Text style={styles.skipBtnText}>Passer</Text>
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
    content: { padding: 16, gap: 16 },
    subtitle: { fontSize: 14, color: AppColors.textSecondary, textAlign: 'center', marginTop: 4 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        gap: 12,
    },
    cardTitle: { fontSize: 16, fontWeight: '600', color: AppColors.textPrimary },
    stars: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 8,
    },
    ratingLabel: {
        textAlign: 'center',
        fontSize: 15,
        fontWeight: '600',
        color: AppColors.star,
    },
    commentInput: {
        borderWidth: 1,
        borderColor: AppColors.border,
        borderRadius: 10,
        padding: 12,
        fontSize: 14,
        color: AppColors.textPrimary,
        minHeight: 100,
    },
    submitBtn: {
        backgroundColor: AppColors.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    submitBtnDisabled: { opacity: 0.5 },
    submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    skipBtn: { alignItems: 'center', padding: 12 },
    skipBtnText: { fontSize: 14, color: AppColors.textSecondary },
});
