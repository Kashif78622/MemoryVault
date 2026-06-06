import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface WelcomeScreenProps {
    navigation: any;
    hasAccount: boolean;
}

export default function WelcomeScreen({ navigation, hasAccount }: WelcomeScreenProps) {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Logo/Icon */}
                <View style={styles.iconContainer}>
                    <Text style={styles.icon}>🔒</Text>
                </View>

                <Text style={styles.title}>Memory Vault</Text>
                <Text style={styles.subtitle}>
                    Your private, encrypted memory storage
                </Text>

                <View style={styles.features}>
                    <View style={styles.feature}>
                        <Text style={styles.featureIcon}>🔐</Text>
                        <Text style={styles.featureText}>End-to-end encrypted</Text>
                    </View>
                    <View style={styles.feature}>
                        <Text style={styles.featureIcon}>☁️</Text>
                        <Text style={styles.featureText}>Google Drive backup</Text>
                    </View>
                    <View style={styles.feature}>
                        <Text style={styles.featureIcon}>🏷️</Text>
                        <Text style={styles.featureText}>Smart categories</Text>
                    </View>
                </View>

                {!hasAccount ? (
                    // New user flow
                    <>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={() => navigation.navigate('Signup')}
                        >
                            <Text style={styles.primaryButtonText}>Create New Vault</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={() => navigation.navigate('Restore')}
                        >
                            <Text style={styles.secondaryButtonText}>Restore from Backup</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    // Existing user flow
                    <>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={() => navigation.navigate('Login')}
                        >
                            <Text style={styles.primaryButtonText}>Unlock My Vault</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={() => navigation.navigate('Restore')}
                        >
                            <Text style={styles.secondaryButtonText}>Restore from Backup</Text>
                        </TouchableOpacity>
                    </>
                )}

                <Text style={styles.securityNote}>
                    🔒 Your passphrase never leaves your device
                </Text>
            </View>
        </SafeAreaView>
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
    iconContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    icon: {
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
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 48,
    },
    features: {
        marginBottom: 48,
    },
    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: '#1a1a1a',
        padding: 12,
        borderRadius: 12,
    },
    featureIcon: {
        fontSize: 24,
        marginRight: 12,
    },
    featureText: {
        color: '#fff',
        fontSize: 16,
    },
    primaryButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: '#1a1a1a',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    secondaryButtonText: {
        color: '#007AFF',
        fontSize: 18,
        fontWeight: '600',
    },
    securityNote: {
        textAlign: 'center',
        color: '#666',
        fontSize: 12,
        marginTop: 24,
    },
});