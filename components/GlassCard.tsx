import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, shadows } from '../theme';

interface GlassCardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    padded?: boolean;
}

export function GlassCard({ children, style, padded = true }: GlassCardProps) {
    return (
        <View style={[styles.card, padded && styles.padded, style]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surfaceGlass,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.card,
    },
    padded: {
        padding: 24,
    },
});
