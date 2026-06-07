export const colors = {
    bg: '#070B14',
    bgElevated: '#0C1222',
    surface: '#151D32',
    surfaceLight: '#1A2440',
    surfaceGlass: 'rgba(21, 29, 50, 0.92)',

    primary: '#6366F1',
    primaryLight: '#818CF8',
    primaryDark: '#4F46E5',
    accent: '#22D3EE',
    success: '#34D399',
    error: '#F87171',
    warning: '#FBBF24',
    info: '#60A5FA',

    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    textInverse: '#FFFFFF',

    border: 'rgba(255, 255, 255, 0.08)',
    borderLight: 'rgba(255, 255, 255, 0.12)',
    borderFocus: 'rgba(99, 102, 241, 0.55)',

    overlay: 'rgba(7, 11, 20, 0.85)',
    overlayHeavy: 'rgba(7, 11, 20, 0.94)',

    glowPrimary: 'rgba(99, 102, 241, 0.18)',
    glowAccent: 'rgba(34, 211, 238, 0.12)',
    glowSuccess: 'rgba(52, 211, 153, 0.15)',
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const radius = {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
    full: 999,
};

export const typography = {
    hero: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.5 },
    title: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.3 },
    heading: { fontSize: 20, fontWeight: '600' as const },
    body: { fontSize: 16, fontWeight: '400' as const },
    bodyMedium: { fontSize: 16, fontWeight: '500' as const },
    caption: { fontSize: 13, fontWeight: '400' as const },
    label: { fontSize: 14, fontWeight: '600' as const, letterSpacing: 0.2 },
    small: { fontSize: 12, fontWeight: '500' as const },
};

export const shadows = {
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
        elevation: 8,
    },
    soft: {
        shadowColor: '#6366F1',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 4,
    },
};

export const theme = { colors, spacing, radius, typography, shadows };
