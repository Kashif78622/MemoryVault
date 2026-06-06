import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CustomAlert } from '../components/CustomAlert';
import { EncryptionService } from '../services/encryptionService';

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
            setTimeout(() => {
                setAlertVisible(false);
            }, 2000);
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
                setTimeout(() => {
                    navigation.replace('Gallery');
                }, 1500);
            } else {
                showAlert('error', 'Restore Failed', result.message, true);
            }
        } catch (error) {
            setAlertVisible(false);
            showAlert('error', 'Error', 'Failed to restore account', true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.content}>
                        <View style={styles.iconContainer}>
                            <Text style={styles.iconEmoji}>🔄</Text>
                        </View>

                        <Text style={styles.title}>Restore Your Vault</Text>
                        <Text style={styles.subtitle}>
                            Enter your recovery phrase to restore access to your memories
                        </Text>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Nickname</Text>
                            <TextInput
                                style={[styles.input, errors.nickname && styles.inputError]}
                                placeholder="Enter your nickname"
                                placeholderTextColor="#666"
                                value={nickname}
                                onChangeText={setNickname}
                            />
                            {errors.nickname ? <Text style={styles.errorText}>{errors.nickname}</Text> : null}
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Recovery Phrase</Text>
                            <TextInput
                                style={[styles.input, styles.textArea, errors.recoveryPhrase && styles.inputError]}
                                placeholder="Enter your 12-word recovery phrase"
                                placeholderTextColor="#666"
                                multiline
                                numberOfLines={3}
                                value={recoveryPhrase}
                                onChangeText={setRecoveryPhrase}
                                autoCapitalize="none"
                            />
                            {errors.recoveryPhrase ? <Text style={styles.errorText}>{errors.recoveryPhrase}</Text> : null}
                            <Text style={styles.hintText}>
                                Enter the 12 words you saved during account creation, separated by spaces
                            </Text>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>New Passphrase</Text>
                            <TextInput
                                style={[styles.input, errors.newPassphrase && styles.inputError]}
                                placeholder="Create a new passphrase"
                                placeholderTextColor="#666"
                                secureTextEntry
                                value={newPassphrase}
                                onChangeText={setNewPassphrase}
                            />
                            {errors.newPassphrase ? <Text style={styles.errorText}>{errors.newPassphrase}</Text> : null}
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Confirm Passphrase</Text>
                            <TextInput
                                style={[styles.input, errors.confirmPassphrase && styles.inputError]}
                                placeholder="Confirm your new passphrase"
                                placeholderTextColor="#666"
                                secureTextEntry
                                value={confirmPassphrase}
                                onChangeText={setConfirmPassphrase}
                            />
                            {errors.confirmPassphrase ? <Text style={styles.errorText}>{errors.confirmPassphrase}</Text> : null}
                        </View>

                        <TouchableOpacity
                            style={styles.restoreButton}
                            onPress={handleRestore}
                            disabled={loading}
                        >
                            <Text style={styles.restoreButtonIcon}>🔄</Text>
                            <Text style={styles.restoreButtonText}>Restore My Vault</Text>
                        </TouchableOpacity>

                        <View style={styles.infoBox}>
                            <Text style={styles.infoIcon}>ℹ️</Text>
                            <Text style={styles.infoText}>
                                Restoring your vault will recover all your memories and categories.
                                You'll need to create a new passphrase.
                            </Text>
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
        paddingTop: 20,
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    iconEmoji: {
        fontSize: 64,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 32,
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        padding: 16,
        color: '#fff',
        fontSize: 16,
    },
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    inputError: {
        borderWidth: 1,
        borderColor: '#f44336',
    },
    errorText: {
        color: '#f44336',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
    hintText: {
        color: '#666',
        fontSize: 12,
        marginTop: 8,
    },
    restoreButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        marginBottom: 20,
    },
    restoreButtonIcon: {
        fontSize: 20,
        color: '#fff',
        marginRight: 8,
    },
    restoreButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    infoBox: {
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    infoIcon: {
        fontSize: 24,
    },
    infoText: {
        flex: 1,
        color: '#666',
        fontSize: 12,
        lineHeight: 18,
    },
});