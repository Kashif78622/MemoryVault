import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EncryptionService } from '../services/encryptionService';

export default function LoginScreen({ navigation }: any) {
    const [passphrase, setPassphrase] = useState('');
    const [nickname, setNickname] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadNickname();
    }, []);

    const loadNickname = async () => {
        const savedNickname = await AsyncStorage.getItem('user_nickname');
        if (savedNickname) {
            setNickname(savedNickname);
        }
    };

    const encryptionService = EncryptionService.getInstance();

    const handleLogin = async () => {
        if (!passphrase) {
            Alert.alert('Error', 'Please enter your passphrase');
            return;
        }

        setLoading(true);
        try {
            const success = await encryptionService.loadMasterKey(passphrase);
            if (success) {
                navigation.replace('Gallery');
            } else {
                Alert.alert('Error', 'Invalid passphrase. Please try again.');
            }
        } catch (error) {
            console.error('Login error:', error);
            Alert.alert('Error', 'Failed to unlock vault');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                {nickname ? (
                    <Text style={styles.welcomeBack}>Welcome back, {nickname}! 👋</Text>
                ) : (
                    <Text style={styles.welcomeBack}>Welcome Back!</Text>
                )}

                <Text style={styles.subtitle}>
                    Enter your passphrase to unlock your memories
                </Text>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Master Passphrase</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your passphrase"
                        placeholderTextColor="#666"
                        secureTextEntry
                        value={passphrase}
                        onChangeText={setPassphrase}
                        autoFocus
                    />
                </View>

                <TouchableOpacity
                    style={styles.loginButton}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.loginButtonText}>Unlock Vault</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.forgotButton}
                    onPress={() => navigation.navigate('Restore')}
                >
                    <Text style={styles.forgotButtonText}>
                        Forgot passphrase? Restore with recovery phrase
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    welcomeBack: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 48,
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
    loginButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 16,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    forgotButton: {
        alignItems: 'center',
    },
    forgotButtonText: {
        color: '#007AFF',
        fontSize: 14,
    },
});