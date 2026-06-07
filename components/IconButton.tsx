import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { AppIcon, AppIconName } from './AppIcon';
import { colors, radius } from '../theme';

interface IconButtonProps {
    icon: AppIconName;
    onPress: () => void;
    size?: number;
    color?: string;
    variant?: 'default' | 'primary' | 'danger';
    style?: ViewStyle;
}

export function IconButton({
    icon,
    onPress,
    size = 22,
    color,
    variant = 'default',
    style,
}: IconButtonProps) {
    const variantStyles = {
        default: styles.default,
        primary: styles.primary,
        danger: styles.danger,
    };

    const iconColor = color || (variant === 'primary' ? colors.primaryLight : variant === 'danger' ? colors.error : colors.text);

    return (
        <TouchableOpacity
            style={[styles.button, variantStyles[variant], style]}
            onPress={onPress}
            activeOpacity={0.75}
        >
            <AppIcon name={icon} size={size} color={iconColor} />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 44,
        height: 44,
        borderRadius: radius.full,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    default: {
        backgroundColor: colors.surface,
    },
    primary: {
        backgroundColor: colors.glowPrimary,
        borderColor: colors.borderFocus,
    },
    danger: {
        backgroundColor: 'rgba(248, 113, 113, 0.12)',
        borderColor: 'rgba(248, 113, 113, 0.3)',
    },
});
