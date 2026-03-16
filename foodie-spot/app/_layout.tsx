// app/_layout.tsx

import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { CartProvider } from '@/contexts/cart-context';
import { LocaleProvider } from '@/contexts/locale-context';
import { AppThemeProvider, useAppTheme } from '@/contexts/theme-context';
import { ToastProvider, useToast } from '@/components/toast-provider';
import { useOffline } from '@/hooks/use-offline';
import { Colors } from '@/constants/theme';
import { setToastContext } from '@/services/toast';
import { storage, STORAGE_KEYS } from '@/services/storage';

/** Initialise la ref module-level pour toastService (hors composants React). */
function ToastBridge() {
  const ctx = useToast();
  useEffect(() => { setToastContext(ctx); }, [ctx]);
  return null;
}

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

function RootLayoutContent() {
  const { isDark } = useAppTheme();
  const { isOnline, pendingCount, isSyncing, syncNow } = useOffline();
  const { isAuthenticated, isLoading, refreshAuth } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const refreshAttempted = useRef(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  // Check onboarding on first mount
  useEffect(() => {
    storage.getItem<string>(STORAGE_KEYS.ONBOARDING_DONE).then(done => {
      if (!done) {
        router.replace('/onboarding');
      }
      setOnboardingChecked(true);
    });
  }, []);

  // Navigation Guard
  useEffect(() => {
    if (isLoading || !onboardingChecked) return;

    const firstSegment = segments[0];
    const protectedRoutes = ['(tabs)', 'cart', 'checkout', 'restaurant', 'dish', 'tracking', 'review'];
    const isProtectedRoute = protectedRoutes.some(route => firstSegment === route || firstSegment?.startsWith(route));
    const isAuthRoute = firstSegment === '(auth)' || firstSegment === 'login' || firstSegment === 'register';

    if (!isAuthenticated && isProtectedRoute) {
      const t = setTimeout(() => router.replace('/login'), 0);
      return () => clearTimeout(t);
    } else if (isAuthenticated && isAuthRoute) {
      const t = setTimeout(() => router.replace('/(tabs)'), 0);
      return () => clearTimeout(t);
    }
  }, [segments, isLoading, isAuthenticated, router, onboardingChecked]);

  useEffect(() => {
    if (segments[0] === '(tabs)' && !isLoading && !isAuthenticated && !refreshAttempted.current) {
      refreshAttempted.current = true;
      refreshAuth();
    }
    if (isAuthenticated) {
      refreshAttempted.current = false;
    }
  }, [segments, isLoading, isAuthenticated, refreshAuth]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingLogo}>🍔</Text>
        <ActivityIndicator size="large" color={Colors.light.tint} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      {!isOnline && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color="#fff" />
          <Text style={styles.bannerText}>
            Hors ligne {pendingCount > 0 && `• ${pendingCount} en attente`}
          </Text>
        </View>
      )}

      {isOnline && pendingCount > 0 && (
        <TouchableOpacity style={styles.syncBanner} onPress={syncNow} disabled={isSyncing}>
          <Ionicons name={isSyncing ? 'sync' : 'sync-outline'} size={16} color="#fff" />
          <Text style={styles.bannerText}>
            {isSyncing ? 'Synchronisation...' : `Synchroniser ${pendingCount} action(s)`}
          </Text>
        </TouchableOpacity>
      )}

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="restaurant/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="dish/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="cart" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="checkout" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="tracking/[orderId]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="review/[orderId]" options={{ presentation: 'modal' }} />
      </Stack>

      <StatusBar style={isDark ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  loadingLogo: { fontSize: 64, marginBottom: 16 },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },
  offlineBanner: { backgroundColor: '#EF4444', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingTop: 50, gap: 8 },
  syncBanner: { backgroundColor: '#F59E0B', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingTop: 50, gap: 8 },
  bannerText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppThemeProvider>
          <ToastProvider>
            <ToastBridge />
            <AuthProvider>
              <CartProvider>
                <LocaleProvider>
                  <RootLayoutContent />
                </LocaleProvider>
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </AppThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
