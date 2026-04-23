export interface ThemeColors {
  primary: string;
  background: string;
  cardBackground: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  accentTagBackground: string;
  accentTagText: string;
  white: string;
  inputBorderDefault: string;
  inputBorderFocused: string;
  errorText: string;
  tabBarBackground: string;
  switchTrackOff: string;
  headerOverlay: string;
}

export const LightColors: ThemeColors = {
  primary: '#01aff1',
  background: '#f6f7f9',
  cardBackground: '#ffffff',
  cardBorder: '#e2e4e9',
  textPrimary: '#1a1a2e',
  textSecondary: '#6b7280',
  accentTagBackground: '#e8f8ff',
  accentTagText: '#0190c8',
  white: '#ffffff',
  inputBorderDefault: '#e2e4e9',
  inputBorderFocused: '#01aff1',
  errorText: '#d32f2f',
  tabBarBackground: '#ffffff',
  switchTrackOff: '#d1d5db',
  headerOverlay: 'rgba(255,255,255,0.2)',
};

export const DarkColors: ThemeColors = {
  primary: '#01aff1',
  background: '#0f1117',
  cardBackground: '#1c1f2e',
  cardBorder: '#2a2d3e',
  textPrimary: '#e8eaf0',
  textSecondary: '#8b92aa',
  accentTagBackground: '#0d2e45',
  accentTagText: '#38c5f5',
  white: '#ffffff',
  inputBorderDefault: '#2a2d3e',
  inputBorderFocused: '#01aff1',
  errorText: '#f28b82',
  tabBarBackground: '#13151f',
  switchTrackOff: '#3a3d4e',
  headerOverlay: 'rgba(255,255,255,0.15)',
};

// Legacy alias — used by modules that haven't migrated to useTheme yet
export const Colors = LightColors;
