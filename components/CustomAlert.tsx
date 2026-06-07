import React from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import { AppIcon, AppIconName } from './AppIcon';
import { colors, radius, typography, shadows } from '../theme';

const { width } = Dimensions.get('window');

interface CustomAlertProps {
    visible: boolean;
    type: 'success' | 'error' | 'info' | 'loading';
    title: string;
    message: string;
    onClose?: () => void;
}

const TYPE_CONFIG = {
    success: { color: colors.success, icon: 'checkmark-circle' as AppIconName },
    error: { color: colors.error, icon: 'close-circle' as AppIconName },
    info: { color: colors.info, icon: 'information-circle' as AppIconName },
    loading: { color: colors.primary, icon: 'hourglass-outline' as AppIconName },
};

export const CustomAlert = ({ visible, type, title, message, onClose }: CustomAlertProps) => {
    const config = TYPE_CONFIG[type] || TYPE_CONFIG.info;

    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.alertContainer}>
                    <View style={[styles.iconCircle, { backgroundColor: `${config.color}22`, borderColor: `${config.color}44` }]}>
                        {type === 'loading' ? (
                            <ActivityIndicator size="large" color={config.color} />
                        ) : (
                            <AppIcon name={config.icon} size={36} color={config.color} />
                        )}
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    {onClose && type !== 'loading' && (
                        <TouchableOpacity style={styles.button} onPress={onClose} activeOpacity={0.85}>
                            <Text style={styles.buttonText}>Got it</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: colors.overlayHeavy,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    alertContainer: {
        width: width * 0.82,
        maxWidth: 320,
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        padding: 28,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.card,
    },
    iconCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
    },
    title: {
        ...typography.heading,
        color: colors.text,
        marginBottom: 8,
        textAlign: 'center',
    },
    message: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    button: {
        backgroundColor: colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: radius.full,
        minWidth: 120,
        alignItems: 'center',
    },
    buttonText: {
        ...typography.bodyMedium,
        color: colors.textInverse,
        fontWeight: '600',
    },
});
