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

export default function RestoreScreen({ navigation }: any) {
    const [recoveryPhrase, setRecoveryPhrase] = useState('');
    const [newPassphrase, setNewPassphrase] = useState('');
    const [confirmPassphrase, setConfirmPassphrase] = useState('');
    const [nickname, setNickname] = useState('');
    const [loading, setLoading] = useState(false);

    const encryptionService = EncryptionService.getInstance();

    const handleRestore = async () => {
        if (!recoveryPhrase.trim()) {
            Alert.alert('Error', 'Please enter your recovery phrase');
            return;
        }

        if (!nickname.trim()) {
            Alert.alert('Error', 'Please enter a nickname');
            return;
        }

        if (newPassphrase !== confirmPassphrase) {
            Alert.alert('Error', 'Passphrases do not match');
            return;
        }

        if (newPassphrase.length < 8) {
            Alert.alert('Error', 'Passphrase must be at least 8 characters');
            return;
        }

        setLoading(true);
        try {
            const success = await encryptionService.recoverFromMnemonic(
                recoveryPhrase,
                newPassphrase
            );

            if (success) {
                await AsyncStorage.setItem('user_exists', 'true');
                await AsyncStorage.setItem('user_nickname', nickname);

                Alert.alert(
                    'Success',
                    'Your vault has been restored! You can now access your memories.',
                    [{ text: 'OK', onPress: () => navigation.replace('Gallery') }]
                );
            } else {
                Alert.alert('Error', 'Invalid recovery phrase. Please check and try again.');
            }
        } catch (error) {
            console.error('Restore error:', error);
            Alert.alert('Error', 'Failed to restore vault');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Restore Your Vault</Text>
                <Text style={styles.subtitle}>
                    Enter your 12-word recovery phrase to restore your memories
                </Text>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Recovery Phrase</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Enter your 12-word recovery phrase"
                        placeholderTextColor="#666"
                        multiline
                        numberOfLines={3}
                        value={recoveryPhrase}
                        onChangeText={setRecoveryPhrase}
                        autoCapitalize="none"
                    />
                    <Text style={styles.hint}>
                        Enter the 12 words you saved during initial setup, separated by spaces
                    </Text>
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Nickname</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="What should we call you?"
                        placeholderTextColor="#666"
                        value={nickname}
                        onChangeText={setNickname}
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>New Master Passphrase</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Create a new passphrase"
                        placeholderTextColor="#666"
                        secureTextEntry
                        value={newPassphrase}
                        onChangeText={setNewPassphrase}
                    />
                    <Text style={styles.hint}>
                        This will replace your old passphrase
                    </Text>
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Confirm Passphrase</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Confirm your new passphrase"
                        placeholderTextColor="#666"
                        secureTextEntry
                        value={confirmPassphrase}
                        onChangeText={setConfirmPassphrase}
                    />
                </View>

                <TouchableOpacity
                    style={styles.restoreButton}
                    onPress={handleRestore}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.restoreButtonText}>Restore Vault</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>Back</Text>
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
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    hint: {
        color: '#666',
        fontSize: 12,
        marginTop: 8,
    },
    restoreButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 16,
    },
    restoreButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    backButton: {
        alignItems: 'center',
        marginTop: 16,
    },
    backButtonText: {
        color: '#666',
        fontSize: 16,
    },
});