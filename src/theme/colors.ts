import { Platform } from 'react-native';

export const colors = {
  // Brand Deep Emerald, Forest Green & Sage
  primary: '#0F4C3A',
  primaryDark: '#07281F',
  primaryLight: '#1B6A53',
  primaryGlow: 'rgba(15, 76, 58, 0.25)',
  primaryGhost: '#EDF5F1',
  
  // Emerald & Mint Accents
  sage: '#D2E4D9',
  sageLight: '#F2F7F4',
  sageDark: '#678A78',
  mint: '#10B981',
  mintLight: '#D1FAE5',
  emeraldGlow: 'rgba(16, 185, 129, 0.2)',
  
  // Warm Neutrals & Glassmorphism Surfaces
  background: '#F5F7F5',
  backgroundDark: '#0B1410',
  surface: '#FFFFFF',
  surfaceGlass: 'rgba(255, 255, 255, 0.82)',
  surfaceGlassDark: 'rgba(15, 30, 24, 0.85)',
  card: '#FFFFFF',
  cardBorder: 'rgba(15, 76, 58, 0.08)',
  cardBorderActive: 'rgba(16, 185, 129, 0.4)',
  divider: '#E4ECE6',
  
  // Text
  textPrimary: '#0F1A15',
  textSecondary: '#4B6055',
  textMuted: '#84988C',
  textInverted: '#FFFFFF',
  textEmerald: '#047857',
  
  // Functional Status
  success: '#10B981',
  successLight: '#ECFDF5',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  danger: '#EF4444',
  dangerLight: '#FEF2F2',
  info: '#3B82F6',
  infoLight: '#EFF6FF',

  // Mood Tracker Palette
  moodSad: '#EF4444',
  moodDown: '#F97316',
  moodNeutral: '#FBBF24',
  moodGood: '#34D399',
  moodJoyful: '#10B981',
};

export const shadows = {
  sm: {
    shadowColor: '#0F4C3A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F4C3A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  lg: {
    shadowColor: '#0F4C3A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 28,
    elevation: 8,
  },
  glow: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 6,
  },
};

export const fonts = {
  heading: Platform.OS === 'web' ? "'Outfit', 'Plus Jakarta Sans', sans-serif" : undefined,
  body: Platform.OS === 'web' ? "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" : undefined,
};

