import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ViewStyle,
    ActivityIndicator,
} from 'react-native';
import { AppIcon, AppIconName } from './AppIcon';
import { colors, radius, typography, shadows } from '../theme';

interface PrimaryButtonProps {
    label: string;
    onPress: () => void;
    icon?: AppIconName;
    variant?: 'primary' | 'secondary' | 'success' | 'ghost';
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
}

export function PrimaryButton({
    label,
    onPress,
    icon,
    variant = 'primary',
    disabled = false,
    loading = false,
    style,
}: PrimaryButtonProps) {
    const variantStyle = {
        primary: styles.primary,
        secondary: styles.secondary,
        success: styles.success,
        ghost: styles.ghost,
    }[variant];

    const textStyle = {
        primary: styles.primaryText,
        secondary: styles.secondaryText,
        success: styles.primaryText,
        ghost: styles.ghostText,
    }[variant];

    const iconColor = variant === 'secondary' || variant === 'ghost' ? colors.primaryLight : colors.textInverse;

    return (
        <TouchableOpacity
            style={[styles.base, variantStyle, disabled && styles.disabled, style]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.85}
        >
            {loading ? (
                <ActivityIndicator color={iconColor} />
            ) : (
                <>
                    {icon && <AppIcon name={icon} size={20} color={iconColor} />}
                    <Text style={textStyle}>{label}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    base: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: radius.md,
        ...shadows.soft,
    },
    primary: {
        backgroundColor: colors.primary,
    },
    secondary: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.borderFocus,
    },
    success: {
        backgroundColor: colors.success,
    },
    ghost: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
        shadowOpacity: 0,
        elevation: 0,
    },
    disabled: {
        opacity: 0.5,
    },
    primaryText: {
        ...typography.bodyMedium,
        color: colors.textInverse,
        fontWeight: '600',
    },
    secondaryText: {
        ...typography.bodyMedium,
        color: colors.primaryLight,
        fontWeight: '600',
    },
    ghostText: {
        ...typography.bodyMedium,
        color: colors.textSecondary,
        fontWeight: '600',
    },
});
