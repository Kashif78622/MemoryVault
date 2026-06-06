import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CustomAlert } from '../components/CustomAlert';
import { EncryptionService } from '../services/encryptionService';

export default function GalleryScreen({ navigation }: any) {
    const [nickname, setNickname] = useState('');
    const [mediaCount, setMediaCount] = useState(0);
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertType, setAlertType] = useState<'success' | 'error' | 'info' | 'loading'>('info');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        const service = EncryptionService.getInstance();
        const name = await service.getNickname();
        const media = await service.getMedia();
        setNickname(name || 'User');
        setMediaCount(media.length);
    };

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

    const handleLogout = async () => {
        setAlertType('info');
        setAlertTitle('Logout');
        setAlertMessage('Are you sure you want to logout?');
        setAlertVisible(true);

        // Custom confirmation - we'll handle with custom alert
        setTimeout(async () => {
            setAlertVisible(false);
            const service = EncryptionService.getInstance();
            await service.logout();
            showAlert('success', 'Logged Out', 'See you next time!', true);
            setTimeout(() => {
                navigation.replace('Login');
            }, 1500);
        }, 2000);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello, {nickname}! 👋</Text>
                    <Text style={styles.stats}>{mediaCount} memories saved</Text>
                </View>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Text style={styles.logoutText}>🚪</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                <View style={styles.placeholderContainer}>
                    <Text style={styles.placeholderIcon}>📸</Text>
                    <Text style={styles.placeholderTitle}>No Memories Yet</Text>
                    <Text style={styles.placeholderText}>
                        Your memories will appear here
                    </Text>
                    <Text style={styles.placeholderSubtext}>
                        We'll add image picking and encryption in the next step
                    </Text>
                </View>
            </View>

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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 20,
        backgroundColor: '#0a0a0a',
        borderBottomWidth: 1,
        borderBottomColor: '#1a1a1a',
    },
    greeting: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    stats: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    logoutButton: {
        backgroundColor: '#1a1a1a',
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoutText: {
        fontSize: 24,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderContainer: {
        alignItems: 'center',
        padding: 24,
    },
    placeholderIcon: {
        fontSize: 64,
        marginBottom: 20,
    },
    placeholderTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    placeholderText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 8,
    },
    placeholderSubtext: {
        fontSize: 14,
        color: '#444',
        textAlign: 'center',
    },
});