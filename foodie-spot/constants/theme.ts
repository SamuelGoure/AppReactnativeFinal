/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

/**
 * Palette centralisée FoodieSpot.
 * Utiliser ces constantes dans tous les écrans/composants
 * pour garantir la cohérence visuelle.
 */
export const AppColors = {
  /** Orange principal — CTA, prix, accents */
  primary: '#FF6B35',
  /** Violet foncé — gradient notifications/header */
  purple: '#8B5CF6',
  /** Rose-violet — gradient header notifications */
  purpleLight: '#a855f7',
  /** Fond clair */
  background: '#FFFFFF',
  /** Fond secondaire */
  backgroundSecondary: '#F9FAFB',
  /** Texte principal */
  textPrimary: '#111827',
  /** Texte secondaire */
  textSecondary: '#6B7280',
  /** Séparateurs */
  border: '#E5E7EB',
  /** Succès */
  success: '#10B981',
  /** Erreur */
  error: '#EF4444',
  /** Avertissement */
  warning: '#F59E0B',
  /** Info */
  info: '#3B82F6',
  /** Jaune étoiles */
  star: '#FFC107',
};

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
