import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../theme';

interface ScreenBackgroundProps {
    children: React.ReactNode;
    style?: ViewStyle;
}

export function ScreenBackground({ children, style }: ScreenBackgroundProps) {
    return (
        <View style={[styles.container, style]}>
            <View style={[styles.glowOrb, styles.glowPrimary]} />
            <View style={[styles.glowOrb, styles.glowAccent]} />
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.bg,
    },
    glowOrb: {
        position: 'absolute',
        borderRadius: 999,
    },
    glowPrimary: {
        width: 280,
        height: 280,
        top: -80,
        right: -60,
        backgroundColor: colors.glowPrimary,
    },
    glowAccent: {
        width: 220,
        height: 220,
        bottom: 120,
        left: -80,
        backgroundColor: colors.glowAccent,
    },
});
