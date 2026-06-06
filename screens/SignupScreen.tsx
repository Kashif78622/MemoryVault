import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EncryptionService } from '../services/encryptionService';

export default function SignupScreen({ navigation }: any) {
    const [nickname, setNickname] = useState('');
    const [passphrase, setPassphrase] = useState('');
    const [confirmPassphrase, setConfirmPassphrase] = useState('');
    const [loading, setLoading] = useState(false);
    const [showRecoveryPhrase, setShowRecoveryPhrase] = useState(false);
    const [recoveryPhrase, setRecoveryPhrase] = useState('');

    const encryptionService = EncryptionService.getInstance();

    const handleSignup = async () => {
        if (!nickname.trim()) {
            Alert.alert('Error', 'Please enter a nickname');
            return;
        }

        if (passphrase !== confirmPassphrase) {
            Alert.alert('Error', 'Passphrases do not match');
            return;
        }

        if (passphrase.length < 8) {
            Alert.alert('Error', 'Passphrase must be at least 8 characters');
            return;
        }

        setLoading(true);
        try {
            // Generate recovery phrase
            const mnemonic = await encryptionService.generateRecoveryPhrase();
            setRecoveryPhrase(mnemonic);

            // Store master key with passphrase
            await encryptionService.storeMasterKey(passphrase);

            // Save user info
            await AsyncStorage.setItem('user_exists', 'true');
            await AsyncStorage.setItem('user_nickname', nickname);

            setShowRecoveryPhrase(true);
        } catch (error) {
            console.error('Signup error:', error);
            Alert.alert('Error', 'Failed to create vault');
        } finally {
            setLoading(false);
        }
    };

    if (showRecoveryPhrase) {
        return (
            <ScrollView style={styles.container}>
                <View style={styles.recoveryContainer}>
                    <Text style={styles.recoveryTitle}>Save Your Recovery Phrase</Text>
                    <Text style={styles.recoveryWarning}>
                        ⚠️ IMPORTANT: Write down these 12 words and keep them safe!
                    </Text>
                    <Text style={styles.recoveryWarning}>
                        This is the ONLY way to recover your data if you forget your passphrase.
                    </Text>

                    <View style={styles.mnemonicContainer}>
                        <Text style={styles.mnemonicText}>{recoveryPhrase}</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.recoveryButton}
                        onPress={() => navigation.replace('Gallery')}
                    >
                        <Text style={styles.recoveryButtonText}>I've Saved My Recovery Phrase</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Create Your Secure Vault</Text>
                <Text style={styles.subtitle}>
                    Your memories will be encrypted and stored locally
                </Text>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Nickname</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="How should we call you?"
                        placeholderTextColor="#666"
                        value={nickname}
                        onChangeText={setNickname}
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Master Passphrase</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Create a strong passphrase"
                        placeholderTextColor="#666"
                        secureTextEntry
                        value={passphrase}
                        onChangeText={setPassphrase}
                    />
                    <Text style={styles.hint}>
                        Use at least 8 characters with numbers and symbols
                    </Text>
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Confirm Passphrase</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Confirm your passphrase"
                        placeholderTextColor="#666"
                        secureTextEntry
                        value={confirmPassphrase}
                        onChangeText={setConfirmPassphrase}
                    />
                </View>

                <TouchableOpacity
                    style={styles.signupButton}
                    onPress={handleSignup}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.signupButtonText}>Create Vault</Text>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    content: {
        padding: 24,
        paddingTop: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 32,
    },
    inputContainer: {
        marginBottom: 24,
    },
    label: {
        color: '#fff',
        fontSize: 16,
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
    hint: {
        color: '#666',
        fontSize: 12,
        marginTop: 8,
    },
    signupButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 16,
    },
    signupButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    recoveryContainer: {
        padding: 24,
        paddingTop: 60,
    },
    recoveryTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
        textAlign: 'center',
    },
    recoveryWarning: {
        color: '#ff9800',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 16,
        lineHeight: 20,
    },
    mnemonicContainer: {
        backgroundColor: '#1a1a1a',
        padding: 20,
        borderRadius: 12,
        marginVertical: 24,
    },
    mnemonicText: {
        color: '#fff',
        fontSize: 18,
        textAlign: 'center',
        fontFamily: 'monospace',
    },
    recoveryButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 24,
    },
    recoveryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});