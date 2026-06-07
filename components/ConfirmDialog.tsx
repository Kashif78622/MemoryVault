import React from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
} from 'react-native';
import { AppIcon, AppIconName } from './AppIcon';
import { colors, radius, typography, shadows, spacing } from '../theme';

const { width } = Dimensions.get('window');

export interface ConfirmDialogProps {
    visible: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'default' | 'destructive';
    icon?: AppIconName;
    onConfirm: () => void;
    onCancel: () => void;
}

export function ConfirmDialog({
    visible,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'default',
    icon,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    const isDestructive = variant === 'destructive';
    const accentColor = isDestructive ? colors.error : colors.primary;
    const dialogIcon = icon ?? (isDestructive ? 'warning-outline' : 'help-circle-outline');

    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View
                        style={[
                            styles.iconCircle,
                            {
                                backgroundColor: `${accentColor}22`,
                                borderColor: `${accentColor}44`,
                            },
                        ]}
                    >
                        <AppIcon name={dialogIcon} size={32} color={accentColor} />
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={onCancel}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.cancelBtnText}>{cancelLabel}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.confirmBtn,
                                isDestructive && styles.confirmBtnDestructive,
                            ]}
                            onPress={onConfirm}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.confirmBtnText}>{confirmLabel}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: colors.overlayHeavy,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.lg,
    },
    container: {
        width: width * 0.85,
        maxWidth: 340,
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        padding: spacing.lg,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.card,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
        borderWidth: 1,
    },
    title: {
        ...typography.heading,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    message: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: spacing.lg,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: radius.md,
        alignItems: 'center',
        backgroundColor: colors.bgElevated,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cancelBtnText: {
        ...typography.bodyMedium,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    confirmBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: radius.md,
        alignItems: 'center',
        backgroundColor: colors.primary,
    },
    confirmBtnDestructive: {
        backgroundColor: colors.error,
    },
    confirmBtnText: {
        ...typography.bodyMedium,
        color: colors.textInverse,
        fontWeight: '600',
    },
});
