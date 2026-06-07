import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CustomAlert } from '../components/CustomAlert';
import { CustomInput } from '../components/CustomInput';
import { WarningBanner } from '../components/WarningBanner';
import { AppIcon } from '../components/AppIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { EncryptionService } from '../services/encryptionService';
import { colors, spacing, radius, typography } from '../theme';

export default function RestoreScreen({ navigation }: any) {
    const [nickname, setNickname] = useState('');
    const [recoveryPhrase, setRecoveryPhrase] = useState('');
    const [newPassphrase, setNewPassphrase] = useState('');
    const [confirmPassphrase, setConfirmPassphrase] = useState('');
    const [loading, setLoading] = useState(false);

    const [alertVisible, setAlertVisible] = useState(false);
    const [alertType, setAlertType] = useState<'success' | 'error' | 'info' | 'loading'>('info');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');

    const [errors, setErrors] = useState({
        nickname: '',
        recoveryPhrase: '',
        newPassphrase: '',
        confirmPassphrase: '',
    });

    const encryptionService = EncryptionService.getInstance();

    const showAlert = (type: 'success' | 'error' | 'info' | 'loading', title: string, message: string, autoClose?: boolean) => {
        setAlertType(type);
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertVisible(true);

        if (autoClose && type !== 'loading') {
            setTimeout(() => setAlertVisible(false), 2000);
        }
    };

    const validateForm = (): boolean => {
        let isValid = true;
        const newErrors = {
            nickname: '',
            recoveryPhrase: '',
            newPassphrase: '',
            confirmPassphrase: '',
        };

        if (!nickname.trim()) {
            newErrors.nickname = 'Nickname is required';
            isValid = false;
        }
        if (!recoveryPhrase.trim()) {
            newErrors.recoveryPhrase = 'Recovery phrase is required';
            isValid = false;
        } else if (recoveryPhrase.trim().split(' ').length !== 12) {
            newErrors.recoveryPhrase = 'Please enter a valid 12-word recovery phrase';
            isValid = false;
        }
        if (!newPassphrase) {
            newErrors.newPassphrase = 'New passphrase is required';
            isValid = false;
        } else if (newPassphrase.length < 4) {
            newErrors.newPassphrase = 'Passphrase must be at least 4 characters';
            isValid = false;
        }
        if (newPassphrase !== confirmPassphrase) {
            newErrors.confirmPassphrase = 'Passphrases do not match';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleRestore = async () => {
        if (!validateForm()) return;

        setLoading(true);
        showAlert('loading', 'Please wait', 'Restoring your vault...');

        try {
            const result = await encryptionService.restoreAccount(nickname, recoveryPhrase, newPassphrase);
            setAlertVisible(false);

            if (result.success) {
                showAlert('success', 'Vault Restored!', 'Your account has been restored successfully', true);
                setTimeout(() => navigation.replace('Gallery'), 1500);
            } else {
                showAlert('error', 'Restore Failed', result.message, true);
            }
        } catch {
            setAlertVisible(false);
            showAlert('error', 'Error', 'Failed to restore account', true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScreenBackground>
            <SafeAreaView style={styles.safeArea} edges={['bottom']}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.heroSection}>
                            <View style={styles.logoRing}>
                                <AppIcon name="refresh-outline" size={36} color={colors.primaryLight} />
                            </View>
                            <Text style={styles.title}>Restore Your Vault</Text>
                            <Text style={styles.subtitle}>
                                Enter your recovery phrase to regain access to your memories
                            </Text>
                        </View>

                        <GlassCard>
                            <CustomInput
                                label="Nickname"
                                placeholder="Enter your nickname"
                                icon="person-outline"
                                value={nickname}
                                onChangeText={setNickname}
                                error={errors.nickname}
                            />

                            <CustomInput
                                label="Recovery Phrase"
                                placeholder="Enter your 12-word recovery phrase"
                                icon="document-text-outline"
                                multiline
                                numberOfLines={3}
                                value={recoveryPhrase}
                                onChangeText={setRecoveryPhrase}
                                error={errors.recoveryPhrase}
                            />
                            {!errors.recoveryPhrase && (
                                <Text style={styles.hintText}>
                                    Enter the 12 words you saved during account creation, separated by spaces
                                </Text>
                            )}

                            <CustomInput
                                label="New Passphrase"
                                placeholder="Create a new passphrase"
                                icon="lock-closed-outline"
                                secureTextEntry
                                value={newPassphrase}
                                onChangeText={setNewPassphrase}
                                error={errors.newPassphrase}
                            />

                            <CustomInput
                                label="Confirm Passphrase"
                                placeholder="Confirm your new passphrase"
                                icon="checkmark-circle-outline"
                                secureTextEntry
                                value={confirmPassphrase}
                                onChangeText={setConfirmPassphrase}
                                error={errors.confirmPassphrase}
                            />

                            <PrimaryButton
                                label="Restore My Vault"
                                icon="refresh-outline"
                                onPress={handleRestore}
                                loading={loading}
                                disabled={loading}
                                style={styles.submitButton}
                            />
                        </GlassCard>

                        <WarningBanner
                            variant="info"
                            message="Restoring your vault will recover all your memories and categories. You'll need to create a new passphrase."
                            style={styles.infoBox}
                        />
                    </ScrollView>
                </KeyboardAvoidingView>

                <CustomAlert
                    visible={alertVisible}
                    type={alertType}
                    title={alertTitle}
                    message={alertMessage}
                    onClose={() => setAlertVisible(false)}
                />
            </SafeAreaView>
        </ScreenBackground>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    heroSection: {
        alignItems: 'center',
        marginBottom: spacing.lg,
        marginTop: spacing.sm,
    },
    logoRing: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: colors.glowPrimary,
        borderWidth: 1,
        borderColor: colors.borderFocus,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    title: {
        ...typography.title,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    subtitle: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
        maxWidth: 300,
        lineHeight: 20,
    },
    submitButton: {
        marginTop: spacing.sm,
    },
    hintText: {
        color: colors.textMuted,
        fontSize: 12,
        marginTop: -10,
        marginBottom: spacing.md,
        marginLeft: 4,
        lineHeight: 17,
    },
    infoBox: {
        marginTop: spacing.lg,
    },
});
