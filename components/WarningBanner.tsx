import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { AppIcon } from './AppIcon';
import { colors, radius, typography } from '../theme';

type WarningVariant = 'warning' | 'danger' | 'info';

interface WarningBannerProps {
    title?: string;
    message: string;
    variant?: WarningVariant;
    style?: ViewStyle;
}

const VARIANT_CONFIG = {
    warning: {
        backgroundColor: 'rgba(251, 191, 36, 0.1)',
        borderColor: 'rgba(251, 191, 36, 0.35)',
        iconColor: colors.warning,
        titleColor: '#FDE68A',
        textColor: '#FCD34D',
        icon: 'warning-outline' as const,
    },
    danger: {
        backgroundColor: 'rgba(248, 113, 113, 0.1)',
        borderColor: 'rgba(248, 113, 113, 0.35)',
        iconColor: colors.error,
        titleColor: '#FCA5A5',
        textColor: '#FECACA',
        icon: 'alert-circle-outline' as const,
    },
    info: {
        backgroundColor: 'rgba(96, 165, 250, 0.1)',
        borderColor: 'rgba(96, 165, 250, 0.35)',
        iconColor: colors.info,
        titleColor: '#93C5FD',
        textColor: '#BFDBFE',
        icon: 'information-circle-outline' as const,
    },
};

export function WarningBanner({ title, message, variant = 'warning', style }: WarningBannerProps) {
    const config = VARIANT_CONFIG[variant];

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: config.backgroundColor, borderColor: config.borderColor },
                style,
            ]}
        >
            <View style={[styles.iconWrap, { backgroundColor: `${config.iconColor}18` }]}>
                <AppIcon name={config.icon} size={20} color={config.iconColor} />
            </View>
            <View style={styles.textContainer}>
                {title ? (
                    <Text style={[styles.title, { color: config.titleColor }]}>{title}</Text>
                ) : null}
                <Text style={[styles.message, { color: config.textColor }]}>{message}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderRadius: radius.md,
        borderWidth: 1,
        padding: 14,
        gap: 12,
    },
    iconWrap: {
        width: 36,
        height: 36,
        borderRadius: radius.sm,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
    },
    title: {
        ...typography.label,
        marginBottom: 4,
    },
    message: {
        ...typography.caption,
        lineHeight: 19,
    },
});
