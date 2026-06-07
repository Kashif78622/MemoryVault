import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { AppIcon } from './AppIcon';
import { colors, radius, typography, shadows } from '../theme';

interface PassphrasePromptProps {
    visible: boolean;
    title: string;
    message: string;
    onCancel: () => void;
    onSubmit: (passphrase: string) => void;
}

export function PassphrasePrompt({
    visible,
    title,
    message,
    onCancel,
    onSubmit,
}: PassphrasePromptProps) {
    const [passphrase, setPassphrase] = useState('');

    useEffect(() => {
        if (!visible) {
            setPassphrase('');
        }
    }, [visible]);

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.overlay}
            >
                <View style={styles.container}>
                    <View style={styles.iconWrap}>
                        <AppIcon name="lock-closed-outline" size={28} color={colors.primaryLight} />
                    </View>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter passphrase"
                        placeholderTextColor={colors.textMuted}
                        secureTextEntry
                        value={passphrase}
                        onChangeText={setPassphrase}
                        autoFocus
                    />
                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={() => onSubmit(passphrase)}
                            activeOpacity={0.85}
                        >
                            <AppIcon name="checkmark-outline" size={18} color={colors.textInverse} />
                            <Text style={styles.submitText}>Restore</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: colors.overlayHeavy,
        justifyContent: 'center',
        padding: 24,
    },
    container: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.card,
    },
    iconWrap: {
        width: 56,
        height: 56,
        borderRadius: radius.md,
        backgroundColor: colors.glowPrimary,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 16,
    },
    title: {
        ...typography.heading,
        color: colors.text,
        textAlign: 'center',
        marginBottom: 8,
    },
    message: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 20,
    },
    input: {
        backgroundColor: colors.bgElevated,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
        color: colors.text,
        fontSize: 16,
        marginBottom: 20,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 12,
        alignItems: 'center',
    },
    cancelButton: {
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    cancelText: {
        ...typography.bodyMedium,
        color: colors.textMuted,
    },
    submitButton: {
        backgroundColor: colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: radius.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    submitText: {
        ...typography.bodyMedium,
        color: colors.textInverse,
        fontWeight: '600',
    },
});
