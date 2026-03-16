import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert, Image, ActivityIndicator, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MapPin, Heart, Moon, ShoppingBag, Phone, Share2, Camera, ChevronRight, Globe, LogOut } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

import { userAPI, uploadAPI } from '@/services/api';
import type { User } from '@/types';
import log from '@/services/logger';
import { useToast } from '@/components/toast-provider';
import { useAuth } from '@/contexts/auth-context';
import { useLocale } from '@/contexts/locale-context';
import { useAppTheme } from '@/contexts/theme-context';
import { AppColors } from '@/constants/theme';

export default function ProfileScreen() {
  const toast = useToast();
  const { logout } = useAuth();
  const { locale, setLocale, t } = useLocale();
  const { isDark, toggleDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(isDark), [isDark]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    setIsLoading(true);
    try {
      const userData = await userAPI.getCurrentUser();
      log.info('Loaded user data:', userData);
      setUser(userData ? { ...userData, favoriteRestaurants: userData.favoriteRestaurants || [] } : null);
    } catch (error) {
      log.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Nous avons besoin d'accéder à vos photos");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      try {
        const imageUrl = await uploadAPI.uploadImage(result.assets[0].uri, 'profile');
        await userAPI.updateProfile({ photo: imageUrl });
        await loadUser();
        toast.success('Photo de profil mise à jour !');
      } catch (error) {
        log.error('Failed to upload profile photo:', error);
        toast.error('Impossible de télécharger la photo');
      }
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t('profile.logout_confirm_title'),
      t('profile.logout_confirm_msg'),
      [
        { text: t('profile.logout_confirm_cancel'), style: 'cancel' },
        { text: t('profile.logout'), style: 'destructive', onPress: async () => { await logout(); } },
      ]
    );
  };

  const handleShareApp = async () => {
    try {
      await Share.share({ message: 'Découvre FoodieSpot, la meilleure app de livraison de repas !' });
    } catch {}
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const iconColor = isDark ? '#aaa' : '#666';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView>
        <View style={styles.header}>
          <View style={styles.profileContainer}>
            <View style={styles.avatarContainer}>
              {user?.photo ? (
                <Image source={{ uri: user.photo }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>
                    {user?.name ? user.name.charAt(0).toUpperCase() : '?'}
                  </Text>
                </View>
              )}
              <TouchableOpacity style={styles.cameraButton} onPress={handlePickImage}>
                <Camera size={14} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.name}>{user?.name ?? '—'}</Text>
            <Text style={styles.email}>{user?.email ?? '—'}</Text>
            <Text style={styles.phone}>{user?.phone ?? '—'}</Text>
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>{t('profile.orders')}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user?.favoriteRestaurants?.length ?? 0}</Text>
            <Text style={styles.statLabel}>{t('profile.favorites')}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>4.8</Text>
            <Text style={styles.statLabel}>{t('profile.reviews')}</Text>
          </View>
        </View>

        <View style={styles.menu}>
          <TouchableOpacity style={styles.menuItem}>
            <MapPin size={20} color={iconColor} />
            <Text style={styles.menuText}>{t('profile.my_addresses')}</Text>
            <View style={styles.menuRight}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{user?.addresses?.length ?? 0}</Text>
              </View>
              <ChevronRight size={18} color={isDark ? '#555' : '#ccc'} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/orders')}>
            <Heart size={20} color={iconColor} />
            <Text style={styles.menuText}>{t('profile.my_favorites')}</Text>
            <View style={styles.menuRight}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{user?.favoriteRestaurants?.length ?? 0}</Text>
              </View>
              <ChevronRight size={18} color={isDark ? '#555' : '#ccc'} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/orders')}>
            <ShoppingBag size={20} color={iconColor} />
            <Text style={styles.menuText}>{t('profile.history')}</Text>
            <ChevronRight size={18} color={isDark ? '#555' : '#ccc'} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => Alert.alert('Support', 'Pour toute assistance, contactez support@foodiespot.fr')}
          >
            <Phone size={20} color={iconColor} />
            <Text style={styles.menuText}>{t('profile.support')}</Text>
            <ChevronRight size={18} color={isDark ? '#555' : '#ccc'} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleShareApp}>
            <Share2 size={20} color={iconColor} />
            <Text style={styles.menuText}>{t('profile.share_app')}</Text>
            <ChevronRight size={18} color={isDark ? '#555' : '#ccc'} />
          </TouchableOpacity>

          <View style={styles.menuItem}>
            <Moon size={20} color={iconColor} />
            <Text style={styles.menuText}>{t('profile.dark_mode')}</Text>
            <Switch
              value={isDark}
              onValueChange={toggleDark}
              trackColor={{ false: '#e0e0e0', true: AppColors.primary }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
          >
            <Globe size={20} color={iconColor} />
            <Text style={styles.menuText}>{t('profile.language')}</Text>
            <View style={styles.menuRight}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{locale.toUpperCase()}</Text>
              </View>
              <ChevronRight size={18} color={isDark ? '#555' : '#ccc'} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
            <LogOut size={20} color={AppColors.primary} />
            <Text style={[styles.menuText, styles.logoutText]}>{t('profile.logout')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (isDark: boolean) => StyleSheet.create({
  container: { flex: 1, backgroundColor: isDark ? '#111' : '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, alignItems: 'center', backgroundColor: isDark ? '#111' : '#fff' },
  profileContainer: { alignItems: 'center' },
  avatarContainer: { position: 'relative', marginBottom: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: isDark ? '#111' : '#fff',
  },
  name: { fontSize: 20, fontWeight: 'bold', marginBottom: 4, color: isDark ? '#f1f1f1' : '#111' },
  email: { fontSize: 14, color: isDark ? '#aaa' : '#666', marginBottom: 2 },
  phone: { fontSize: 12, color: isDark ? '#777' : '#999' },
  stats: {
    flexDirection: 'row',
    backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: isDark ? '#333' : '#e0e0e0' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: AppColors.primary, marginBottom: 4 },
  statLabel: { fontSize: 12, color: isDark ? '#aaa' : '#666' },
  menu: {
    backgroundColor: isDark ? '#1a1a1a' : '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
    marginBottom: 32,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#333' : '#f0f0f0',
  },
  menuText: { flex: 1, fontSize: 16, marginLeft: 12, color: isDark ? '#f1f1f1' : '#111' },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { backgroundColor: isDark ? '#2a1a14' : '#FFE5DB', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText: { fontSize: 12, color: AppColors.primary, fontWeight: '600' },
  logoutItem: { borderBottomWidth: 0 },
  logoutText: { color: AppColors.primary, fontWeight: '600' },
});
