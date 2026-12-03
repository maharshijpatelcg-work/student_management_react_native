import { Platform } from 'react-native';

export const AppTheme = {
  colors: {
    background: '#09090F',
    backgroundElevated: '#101018',

    surface: '#151521',
    surfaceElevated: '#1C1C2A',

    border: '#29293A',
    borderStrong: '#38384D',

    primary: '#8B5CF6',
    primaryLight: '#A78BFA',
    primaryDark: '#6D28D9',

    textPrimary: '#F8FAFC',
    textSecondary: '#A1A1AA',
    textMuted: '#71717A',

    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#38BDF8',

    white: '#FFFFFF',
    black: '#000000',
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },

  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    full: 999,
  },
} as const;

export const Colors = {
  light: {
    text: AppTheme.colors.textPrimary,
    background: AppTheme.colors.background,
    tint: AppTheme.colors.primaryLight,
    icon: AppTheme.colors.textSecondary,
    tabIconDefault: AppTheme.colors.textMuted,
    tabIconSelected: AppTheme.colors.primaryLight,
  },

  dark: {
    text: AppTheme.colors.textPrimary,
    background: AppTheme.colors.background,
    tint: AppTheme.colors.primaryLight,
    icon: AppTheme.colors.textSecondary,
    tabIconDefault: AppTheme.colors.textMuted,
    tabIconSelected: AppTheme.colors.primaryLight,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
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
    rounded: "'SF Pro Rounded', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});
