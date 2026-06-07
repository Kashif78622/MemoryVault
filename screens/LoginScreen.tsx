import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import * as Clipboard from 'expo-clipboard';
import { CustomInput } from '../components/CustomInput';
import { CustomAlert } from '../components/CustomAlert';
import { PassphrasePrompt } from '../components/PassphrasePrompt';
import { WarningBanner } from '../components/WarningBanner';
import { AppIcon } from '../components/AppIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProgressOverlay } from '../components/ProgressOverlay';
import { EncryptionService } from '../services/encryptionService';
import { BackupService } from '../services/backupService';
import { colors, spacing, radius, typography } from '../theme';

export default function LoginScreen({ navigation }: any) {
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [nickname, setNickname] = useState('');
    const [passphrase, setPassphrase] = useState('');
    const [confirmPassphrase, setConfirmPassphrase] = useState('');
    const [loading, setLoading] = useState(false);
    const [showRecoveryDisplay, setShowRecoveryDisplay] = useState(false);
    const [generatedRecoveryPhrase, setGeneratedRecoveryPhrase] = useState('');

    const [alertVisible, setAlertVisible] = useState(false);
    const [alertType, setAlertType] = useState<'success' | 'error' | 'info' | 'loading'>('info');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');

    const [errors, setErrors] = useState({
        nickname: '',
        passphrase: '',
        confirmPassphrase: '',
    });
    const [showPassphrasePrompt, setShowPassphrasePrompt] = useState(false);
    const [pendingRestoreUri, setPendingRestoreUri] = useState<string | null>(null);
    const [restoreProgressVisible, setRestoreProgressVisible] = useState(false);
    const [restoreProgressCurrent, setRestoreProgressCurrent] = useState(0);
    const [restoreProgressTotal, setRestoreProgressTotal] = useState(1);
    const [restoreProgressMessage, setRestoreProgressMessage] = useState('');

    const encryptionService = EncryptionService.getInstance();
    const backupService = BackupService.getInstance();

    const showAlert = (type: 'success' | 'error' | 'info' | 'loading', title: string, message: string, autoClose?: boolean) => {
        setAlertType(type);
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertVisible(true);

        if (autoClose && type !== 'loading') {
            setTimeout(() => setAlertVisible(false), 2000);
        }
    };

    const validateLogin = (): boolean => {
        let isValid = true;
        const newErrors = { nickname: '', passphrase: '', confirmPassphrase: '' };

        if (!nickname.trim()) {
            newErrors.nickname = 'Nickname is required';
            isValid = false;
        }
        if (!passphrase) {
            newErrors.passphrase = 'Passphrase is required';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const validateSignup = (): boolean => {
        let isValid = true;
        const newErrors = { nickname: '', passphrase: '', confirmPassphrase: '' };

        if (!nickname.trim()) {
            newErrors.nickname = 'Nickname is required';
            isValid = false;
        } else if (nickname.length < 3) {
            newErrors.nickname = 'Nickname must be at least 3 characters';
            isValid = false;
        }
        if (!passphrase) {
            newErrors.passphrase = 'Passphrase is required';
            isValid = false;
        } else if (passphrase.length < 4) {
            newErrors.passphrase = 'Passphrase must be at least 4 characters';
            isValid = false;
        }
        if (passphrase !== confirmPassphrase) {
            newErrors.confirmPassphrase = 'Passphrases do not match';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleRestoreFromBackupFile = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: '*/*',
                copyToCacheDirectory: true,
            });
            if (result.canceled || !result.assets?.[0]) return;
            setPendingRestoreUri(result.assets[0].uri);
            setShowPassphrasePrompt(true);
        } catch {
            showAlert('error', 'Error', 'Failed to select backup file', true);
        }
    };

    const handleRestoreWithPassphrase = async (passphraseInput: string) => {
        setShowPassphrasePrompt(false);

        if (!passphraseInput) {
            showAlert('error', 'Error', 'Passphrase is required', true);
            return;
        }
        if (!pendingRestoreUri) {
            showAlert('error', 'Error', 'No backup file selected', true);
            return;
        }

        setLoading(true);
        setRestoreProgressVisible(true);
        setRestoreProgressCurrent(0);
        setRestoreProgressTotal(1);
        setRestoreProgressMessage('Starting restore...');

        try {
            const restoreResult = await backupService.restoreFromBackup(
                pendingRestoreUri,
                passphraseInput,
                (progress) => {
                    setRestoreProgressCurrent(progress.current);
                    setRestoreProgressTotal(progress.total);
                    setRestoreProgressMessage(progress.message);
                }
            );

            if (restoreResult.success) {
                showAlert('success', 'Vault Restored!', restoreResult.message || 'Backup restored successfully', true);
                setTimeout(() => navigation.replace('Gallery'), 1500);
            } else {
                showAlert('error', 'Restore Failed', restoreResult.error || 'Could not restore backup', true);
            }
        } catch {
            showAlert('error', 'Restore Failed', 'An error occurred', true);
        } finally {
            setLoading(false);
            setPendingRestoreUri(null);
            setRestoreProgressVisible(false);
        }
    };

    const handleLogin = async () => {
        if (!validateLogin()) return;

        setLoading(true);
        showAlert('loading', 'Please wait', 'Verifying credentials...');

        try {
            const result = await encryptionService.login(nickname, passphrase);
            setAlertVisible(false);

            if (result.success) {
                showAlert('success', 'Welcome back!', `Hello, ${nickname}!`, true);
                setTimeout(() => navigation.replace('Gallery'), 1500);
            } else {
                showAlert('error', 'Login Failed', result.message, true);
            }
        } catch {
            setAlertVisible(false);
            showAlert('error', 'Error', 'An unexpected error occurred', true);
        } finally {
            setLoading(false);
        }
    };

    const handleSignup = async () => {
        if (!validateSignup()) return;

        setLoading(true);
        showAlert('loading', 'Please wait', 'Creating your secure vault...');

        try {
            const result = await encryptionService.createAccount(nickname, passphrase);
            setAlertVisible(false);

            if (result.success) {
                setGeneratedRecoveryPhrase(result.message);
                setShowRecoveryDisplay(true);
                showAlert('success', 'Account Created!', 'Your vault has been created successfully', true);
            } else {
                showAlert('error', 'Signup Failed', result.message, true);
            }
        } catch {
            setAlertVisible(false);
            showAlert('error', 'Error', 'Failed to create account', true);
        } finally {
            setLoading(false);
        }
    };

    const handleCopyRecoveryPhrase = async () => {
        await Clipboard.setStringAsync(generatedRecoveryPhrase);
        showAlert('success', 'Copied!', 'Recovery phrase copied to clipboard', true);
    };

    if (showRecoveryDisplay) {
        return (
            <ScreenBackground>
                <SafeAreaView style={styles.safeArea}>
                    <ScrollView contentContainerStyle={styles.recoveryContainer}>
                        <GlassCard>
                            <View style={styles.logoRing}>
                                <AppIcon name="shield-checkmark-outline" size={40} color={colors.primaryLight} />
                            </View>

                            <Text style={styles.recoveryTitle}>Save Recovery Phrase</Text>
                            <Text style={styles.recoverySubtitle}>
                                Store these words somewhere safe — they are your only backup if you forget your passphrase.
                            </Text>

                            <WarningBanner
                                title="Important"
                                message="Write down these 12 words and keep them safe. This is the ONLY way to recover your account if you forget your passphrase."
                                variant="warning"
                                style={styles.recoveryWarningBanner}
                            />

                            <View style={styles.phraseBox}>
                                <Text style={styles.phraseText}>{generatedRecoveryPhrase}</Text>
                                <TouchableOpacity style={styles.copyButton} onPress={handleCopyRecoveryPhrase}>
                                    <AppIcon name="copy-outline" size={18} color={colors.primaryLight} />
                                    <Text style={styles.copyButtonText}>Copy to clipboard</Text>
                                </TouchableOpacity>
                            </View>

                            <PrimaryButton
                                label="I've Saved My Recovery Phrase"
                                icon="checkmark-circle-outline"
                                onPress={() => navigation.replace('Gallery')}
                            />
                        </GlassCard>
                    </ScrollView>
                    <CustomAlert
                        visible={alertVisible}
                        type={alertType}
                        title={alertTitle}
                        message={alertMessage}
                        onClose={() => setAlertVisible(false)}
                    />
                    <PassphrasePrompt
                        visible={showPassphrasePrompt}
                        title="Enter Passphrase"
                        message="Enter the passphrase used when this backup was created"
                        onCancel={() => {
                            setShowPassphrasePrompt(false);
                            setPendingRestoreUri(null);
                        }}
                        onSubmit={handleRestoreWithPassphrase}
                    />
                    <ProgressOverlay
                        visible={restoreProgressVisible}
                        title="Restoring Vault"
                        current={restoreProgressCurrent}
                        total={restoreProgressTotal}
                        subtitle={restoreProgressMessage}
                        minimized={false}
                        icon="cloud-download-outline"
                    />
                </SafeAreaView>
            </ScreenBackground>
        );
    }

    return (
        <ScreenBackground>
            <SafeAreaView style={styles.safeArea}>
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
                                <AppIcon name="lock-closed" size={36} color={colors.primaryLight} />
                            </View>
                            <Text style={styles.title}>Memory Vault</Text>
                            <Text style={styles.subtitle}>
                                Your private, encrypted memory storage
                            </Text>
                        </View>

                        <GlassCard style={styles.formCard}>
                            <View style={styles.modeSwitch}>
                                <TouchableOpacity
                                    style={[styles.modeButton, isLoginMode && styles.activeMode]}
                                    onPress={() => {
                                        setIsLoginMode(true);
                                        setErrors({ nickname: '', passphrase: '', confirmPassphrase: '' });
                                    }}
                                >
                                    <AppIcon
                                        name="key-outline"
                                        size={18}
                                        color={isLoginMode ? colors.textInverse : colors.textMuted}
                                    />
                                    <Text style={[styles.modeText, isLoginMode && styles.activeModeText]}>
                                        Login
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.modeButton, !isLoginMode && styles.activeMode]}
                                    onPress={() => {
                                        setIsLoginMode(false);
                                        setErrors({ nickname: '', passphrase: '', confirmPassphrase: '' });
                                    }}
                                >
                                    <AppIcon
                                        name="sparkles-outline"
                                        size={18}
                                        color={!isLoginMode ? colors.textInverse : colors.textMuted}
                                    />
                                    <Text style={[styles.modeText, !isLoginMode && styles.activeModeText]}>
                                        Create
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            <CustomInput
                                label="Nickname"
                                placeholder="Enter your nickname"
                                icon="person"
                                value={nickname}
                                onChangeText={setNickname}
                                error={errors.nickname}
                            />

                            <CustomInput
                                label="Passphrase"
                                placeholder="Enter your passphrase"
                                icon="lock"
                                secureTextEntry
                                value={passphrase}
                                onChangeText={setPassphrase}
                                error={errors.passphrase}
                            />

                            {!isLoginMode && (
                                <CustomInput
                                    label="Confirm Passphrase"
                                    placeholder="Confirm your passphrase"
                                    icon="check"
                                    secureTextEntry
                                    value={confirmPassphrase}
                                    onChangeText={setConfirmPassphrase}
                                    error={errors.confirmPassphrase}
                                />
                            )}

                            <PrimaryButton
                                label={isLoginMode ? 'Unlock Vault' : 'Create Vault'}
                                icon={isLoginMode ? 'lock-open-outline' : 'shield-outline'}
                                onPress={isLoginMode ? handleLogin : handleSignup}
                                loading={loading}
                                disabled={loading}
                                style={styles.submitButton}
                            />
                        </GlassCard>

                        <View style={styles.restoreContainer}>
                            <TouchableOpacity
                                onPress={handleRestoreFromBackupFile}
                                style={styles.restoreLink}
                            >
                                <AppIcon name="folder-open-outline" size={18} color={colors.primaryLight} />
                                <Text style={styles.restoreText}>
                                    Restore from backup file (.mvault)
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleRestoreFromBackupFile}
                                style={styles.restoreLink}
                            >
                                <AppIcon name="cloud-outline" size={18} color={colors.primaryLight} />
                                <Text style={styles.restoreText}>
                                    Restore from Google Drive (.mvault)
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('Restore')}
                                style={styles.restoreLink}
                            >
                                <AppIcon name="refresh-outline" size={18} color={colors.primaryLight} />
                                <Text style={styles.restoreText}>
                                    Forgot passphrase? Use recovery phrase
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>

                <CustomAlert
                    visible={alertVisible}
                    type={alertType}
                    title={alertTitle}
                    message={alertMessage}
                    onClose={() => setAlertVisible(false)}
                />
                <PassphrasePrompt
                    visible={showPassphrasePrompt}
                    title="Enter Passphrase"
                    message="Enter the passphrase used when this backup was created"
                    onCancel={() => {
                        setShowPassphrasePrompt(false);
                        setPendingRestoreUri(null);
                    }}
                    onSubmit={handleRestoreWithPassphrase}
                />
                <ProgressOverlay
                    visible={restoreProgressVisible}
                    title="Restoring Vault"
                    current={restoreProgressCurrent}
                    total={restoreProgressTotal}
                    subtitle={restoreProgressMessage}
                    minimized={false}
                    icon="cloud-download-outline"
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
        justifyContent: 'center',
    },
    heroSection: {
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    logoRing: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.glowPrimary,
        borderWidth: 1,
        borderColor: colors.borderFocus,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    title: {
        ...typography.hero,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    subtitle: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
        maxWidth: 280,
        lineHeight: 20,
    },
    formCard: {
        marginBottom: spacing.md,
    },
    modeSwitch: {
        flexDirection: 'row',
        backgroundColor: colors.bgElevated,
        borderRadius: radius.md,
        padding: 4,
        marginBottom: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    modeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderRadius: radius.sm,
    },
    activeMode: {
        backgroundColor: colors.primary,
    },
    modeText: {
        color: colors.textMuted,
        fontSize: 15,
        fontWeight: '600',
    },
    activeModeText: {
        color: colors.textInverse,
    },
    submitButton: {
        marginTop: spacing.sm,
    },
    restoreContainer: {
        alignItems: 'center',
        paddingTop: spacing.md,
        gap: 4,
    },
    restoreLink: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 10,
    },
    restoreText: {
        color: colors.primaryLight,
        fontSize: 14,
        fontWeight: '500',
    },
    recoveryContainer: {
        flexGrow: 1,
        padding: spacing.lg,
        justifyContent: 'center',
    },
    recoveryTitle: {
        ...typography.title,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    recoverySubtitle: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.md,
        lineHeight: 20,
    },
    recoveryWarningBanner: {
        marginBottom: spacing.md,
    },
    phraseBox: {
        backgroundColor: colors.bgElevated,
        padding: spacing.lg,
        borderRadius: radius.md,
        marginBottom: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    phraseText: {
        color: colors.text,
        fontSize: 14,
        textAlign: 'center',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        lineHeight: 22,
        marginBottom: spacing.md,
    },
    copyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 10,
        borderRadius: radius.sm,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.borderFocus,
    },
    copyButtonText: {
        color: colors.primaryLight,
        fontSize: 14,
        fontWeight: '600',
    },
});
