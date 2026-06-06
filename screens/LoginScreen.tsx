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
import { CustomInput } from '../components/CustomInput';
import { CustomAlert } from '../components/CustomAlert';
import { EncryptionService } from '../services/encryptionService';

export default function LoginScreen({ navigation }: any) {
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [nickname, setNickname] = useState('');
    const [passphrase, setPassphrase] = useState('');
    const [confirmPassphrase, setConfirmPassphrase] = useState('');
    const [loading, setLoading] = useState(false);
    const [showRecoveryDisplay, setShowRecoveryDisplay] = useState(false);
    const [generatedRecoveryPhrase, setGeneratedRecoveryPhrase] = useState('');

    // Alert states
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertType, setAlertType] = useState<'success' | 'error' | 'info' | 'loading'>('info');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');

    // Validation errors
    const [errors, setErrors] = useState({
        nickname: '',
        passphrase: '',
        confirmPassphrase: '',
    });

    const encryptionService = EncryptionService.getInstance();

    const showAlert = (type: 'success' | 'error' | 'info' | 'loading', title: string, message: string, autoClose?: boolean) => {
        setAlertType(type);
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertVisible(true);

        if (autoClose && type !== 'loading') {
            setTimeout(() => {
                setAlertVisible(false);
            }, 2000);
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

    const handleLogin = async () => {
        if (!validateLogin()) return;

        setLoading(true);
        showAlert('loading', 'Please wait', 'Verifying credentials...');

        try {
            const result = await encryptionService.login(nickname, passphrase);
            setAlertVisible(false);

            if (result.success) {
                showAlert('success', 'Welcome back!', `Hello, ${nickname}!`, true);
                setTimeout(() => {
                    navigation.replace('Gallery');
                }, 1500);
            } else {
                showAlert('error', 'Login Failed', result.message, true);
            }
        } catch (error) {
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
        } catch (error) {
            setAlertVisible(false);
            showAlert('error', 'Error', 'Failed to create account', true);
        } finally {
            setLoading(false);
        }
    };

    if (showRecoveryDisplay) {
        return (
            <SafeAreaView style={styles.container}>
                <ScrollView contentContainerStyle={styles.recoveryContainer}>
                    <View style={styles.recoveryCard}>
                        <Text style={styles.recoveryIconEmoji}>🔐</Text>
                        <Text style={styles.recoveryTitle}>Save Recovery Phrase</Text>
                        <Text style={styles.recoveryWarning}>
                            ⚠️ IMPORTANT: Write down these 12 words and keep them safe!
                        </Text>
                        <Text style={styles.recoveryWarning}>
                            This is the ONLY way to recover your account if you forget your passphrase.
                        </Text>

                        <View style={styles.phraseBox}>
                            <Text style={styles.phraseText}>{generatedRecoveryPhrase}</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.recoveryButton}
                            onPress={() => navigation.replace('Gallery')}
                        >
                            <Text style={styles.recoveryButtonText}>I've Saved My Recovery Phrase</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.content}>
                        {/* Logo/Icon */}
                        <View style={styles.iconContainer}>
                            <Text style={styles.iconEmoji}>🔒</Text>
                        </View>

                        <Text style={styles.title}>Memory Vault</Text>
                        <Text style={styles.subtitle}>
                            Your private encrypted memory storage
                        </Text>

                        {/* Mode Switch - Only Login and Create */}
                        <View style={styles.modeSwitch}>
                            <TouchableOpacity
                                style={[styles.modeButton, isLoginMode && styles.activeMode]}
                                onPress={() => {
                                    setIsLoginMode(true);
                                    setErrors({ nickname: '', passphrase: '', confirmPassphrase: '' });
                                }}
                            >
                                <Text style={styles.modeIcon}>🔑</Text>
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
                                <Text style={styles.modeIcon}>✨</Text>
                                <Text style={[styles.modeText, !isLoginMode && styles.activeModeText]}>
                                    Create Account
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Nickname Field */}
                        <CustomInput
                            label="Nickname"
                            placeholder="Enter your nickname"
                            icon="person"
                            value={nickname}
                            onChangeText={setNickname}
                            error={errors.nickname}
                        />

                        {/* Passphrase Field */}
                        <CustomInput
                            label="Passphrase"
                            placeholder="Enter your passphrase"
                            icon="lock"
                            secureTextEntry
                            value={passphrase}
                            onChangeText={setPassphrase}
                            error={errors.passphrase}
                        />

                        {/* Confirm Passphrase (Signup only) */}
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

                        {/* Action Button */}
                        <TouchableOpacity
                            style={styles.button}
                            onPress={isLoginMode ? handleLogin : handleSignup}
                            disabled={loading}
                        >
                            <Text style={styles.buttonIcon}>
                                {isLoginMode ? '🔓' : '🛡️'}
                            </Text>
                            <Text style={styles.buttonText}>
                                {isLoginMode ? ' Unlock Vault' : ' Create Vault'}
                            </Text>
                        </TouchableOpacity>

                        {/* Restore Link at Bottom */}
                        <View style={styles.restoreContainer}>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('Restore')}
                                style={styles.restoreLink}
                            >
                                <Text style={styles.restoreIcon}>🔄</Text>
                                <Text style={styles.restoreText}>
                                    Forgot passphrase? Restore with recovery phrase
                                </Text>
                            </TouchableOpacity>
                        </View>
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
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    iconEmoji: {
        fontSize: 80,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 48,
    },
    modeSwitch: {
        flexDirection: 'row',
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        padding: 4,
        marginBottom: 32,
    },
    modeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderRadius: 8,
    },
    activeMode: {
        backgroundColor: '#007AFF',
    },
    modeIcon: {
        fontSize: 20,
    },
    modeText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '600',
    },
    activeModeText: {
        color: '#fff',
    },
    button: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        marginBottom: 24,
    },
    buttonIcon: {
        fontSize: 20,
        color: '#fff',
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    restoreContainer: {
        alignItems: 'center',
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#1a1a1a',
    },
    restoreLink: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 12,
    },
    restoreIcon: {
        fontSize: 18,
    },
    restoreText: {
        color: '#007AFF',
        fontSize: 14,
        textAlign: 'center',
    },
    recoveryContainer: {
        flexGrow: 1,
        padding: 24,
        justifyContent: 'center',
    },
    recoveryCard: {
        backgroundColor: '#1a1a1a',
        borderRadius: 16,
        padding: 24,
    },
    recoveryIconEmoji: {
        fontSize: 60,
        textAlign: 'center',
        marginBottom: 16,
    },
    recoveryTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 16,
    },
    recoveryWarning: {
        color: '#ff9800',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 8,
    },
    phraseBox: {
        backgroundColor: '#0a0a0a',
        padding: 20,
        borderRadius: 12,
        marginVertical: 24,
    },
    phraseText: {
        color: '#fff',
        fontSize: 14,
        textAlign: 'center',
        fontFamily: 'monospace',
    },
    recoveryButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    recoveryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});