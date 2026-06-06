import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Alert,
    Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { CustomAlert } from '../components/CustomAlert';
import { EncryptionService } from '../services/encryptionService';

interface MediaItem {
    id: string;
    filename: string;
    uri?: string;
    created_at: string;
    type: 'image' | 'video';
}

export default function GalleryScreen({ navigation }: any) {
    const [nickname, setNickname] = useState('');
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [showRestoreModal, setShowRestoreModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const [alertVisible, setAlertVisible] = useState(false);
    const [alertType, setAlertType] = useState<'success' | 'error' | 'info' | 'loading'>('info');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');

    const encryptionService = EncryptionService.getInstance();

    useEffect(() => {
        loadUserData();
        loadMedia();
    }, []);

    const loadUserData = async () => {
        const name = await encryptionService.getNickname();
        setNickname(name || 'User');
    };

    const loadMedia = async () => {
        const savedMedia = await encryptionService.getMedia();
        setMedia(savedMedia);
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

    const requestPermissions = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            showAlert('error', 'Permission Needed', 'Please grant permission to access your media library', true);
            return false;
        }
        return true;
    };

    const importFromDevice = async () => {
        const hasPermission = await requestPermissions();
        if (!hasPermission) return;

        setLoading(true);
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.All,
                quality: 1,
                allowsMultipleSelection: true,
            });

            if (!result.canceled && result.assets.length > 0) {
                for (const asset of result.assets) {
                    const newMedia: MediaItem = {
                        id: Date.now().toString() + Math.random(),
                        filename: asset.fileName || `memory_${Date.now()}`,
                        uri: asset.uri,
                        created_at: new Date().toISOString(),
                        type: asset.type === 'video' ? 'video' : 'image',
                    };
                    await encryptionService.saveMedia(newMedia);
                }
                await loadMedia();
                showAlert('success', 'Success!', `${result.assets.length} memories imported`, true);
            }
        } catch (error) {
            showAlert('error', 'Error', 'Failed to import memories', true);
        } finally {
            setLoading(false);
        }
    };

    const restoreFromLocal = async () => {
        setShowRestoreModal(false);
        showAlert('loading', 'Restoring', 'Looking for local backups...');

        setTimeout(async () => {
            setAlertVisible(false);
            const localBackup = await encryptionService.getLocalBackup();
            if (localBackup) {
                await encryptionService.restoreFromLocalBackup(localBackup);
                await loadMedia();
                showAlert('success', 'Restored!', 'Local backup restored successfully', true);
            } else {
                showAlert('info', 'No Backup Found', 'No local backup available', true);
            }
        }, 1500);
    };

    const restoreFromGoogleDrive = async () => {
        setShowRestoreModal(false);
        showAlert('loading', 'Connecting', 'Connecting to Google Drive...');

        setTimeout(async () => {
            setAlertVisible(false);
            showAlert('info', 'Coming Soon', 'Google Drive backup will be available in the next update', true);
        }, 1500);
    };

    const handleLogout = async () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await encryptionService.logout();
                    showAlert('success', 'Logged Out', 'See you next time!', true);
                    setTimeout(() => {
                        navigation.replace('Login');
                    }, 1500);
                },
            },
        ]);
    };

    const renderMediaItem = ({ item }: { item: MediaItem }) => (
        <View style={styles.mediaCard}>
            <View style={styles.mediaIconContainer}>
                <Text style={styles.mediaIcon}>{item.type === 'image' ? '🖼️' : '🎬'}</Text>
            </View>
            <View style={styles.mediaInfo}>
                <Text style={styles.mediaName} numberOfLines={1}>{item.filename}</Text>
                <Text style={styles.mediaDate}>
                    {new Date(item.created_at).toLocaleDateString()}
                </Text>
            </View>
            <Text style={styles.mediaType}>{item.type}</Text>
        </View>
    );

    if (media.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Hello, {nickname}! 👋</Text>
                        <Text style={styles.stats}>0 memories</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutText}>🚪</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.emptyContainer}>
                    <View style={styles.emptyIconContainer}>
                        <Text style={styles.emptyIcon}>🔒</Text>
                    </View>
                    <Text style={styles.emptyTitle}>No Memories Found</Text>
                    <Text style={styles.emptySubtitle}>
                        Your vault is empty. Import memories from your device or restore from backup.
                    </Text>

                    <View style={styles.actionButtons}>
                        <TouchableOpacity style={styles.importButton} onPress={importFromDevice}>
                            <Text style={styles.importIcon}>📱</Text>
                            <Text style={styles.importButtonText}>Import from Device</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.restoreButton} onPress={() => setShowRestoreModal(true)}>
                            <Text style={styles.restoreIcon}>🔄</Text>
                            <Text style={styles.restoreButtonText}>Restore from Backup</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Restore Options Modal */}
                <Modal
                    visible={showRestoreModal}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowRestoreModal(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Restore Your Vault</Text>
                                <TouchableOpacity onPress={() => setShowRestoreModal(false)}>
                                    <Text style={styles.modalClose}>✕</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.modalContent}>
                                <TouchableOpacity style={styles.modalOption} onPress={restoreFromLocal}>
                                    <View style={styles.optionIconContainer}>
                                        <Text style={styles.optionIcon}>📁</Text>
                                    </View>
                                    <View style={styles.optionTextContainer}>
                                        <Text style={styles.optionTitle}>Local Backup</Text>
                                        <Text style={styles.optionDescription}>
                                            Restore from backup saved on this device
                                        </Text>
                                    </View>
                                    <Text style={styles.optionArrow}>→</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.modalOption} onPress={restoreFromGoogleDrive}>
                                    <View style={styles.optionIconContainer}>
                                        <Text style={styles.optionIcon}>☁️</Text>
                                    </View>
                                    <View style={styles.optionTextContainer}>
                                        <Text style={styles.optionTitle}>Google Drive</Text>
                                        <Text style={styles.optionDescription}>
                                            Restore from cloud backup
                                        </Text>
                                    </View>
                                    <Text style={styles.optionArrow}>→</Text>
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                style={styles.modalCancel}
                                onPress={() => setShowRestoreModal(false)}
                            >
                                <Text style={styles.modalCancelText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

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

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello, {nickname}! 👋</Text>
                    <Text style={styles.stats}>{media.length} memories</Text>
                </View>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Text style={styles.logoutText}>🚪</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={media}
                keyExtractor={(item) => item.id}
                renderItem={renderMediaItem}
                contentContainerStyle={styles.list}
                ListHeaderComponent={
                    <TouchableOpacity style={styles.addButton} onPress={importFromDevice}>
                        <Text style={styles.addButtonIcon}>➕</Text>
                        <Text style={styles.addButtonText}>Add More Memories</Text>
                    </TouchableOpacity>
                }
            />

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
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyIcon: {
        fontSize: 48,
    },
    emptyTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    emptySubtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 22,
    },
    actionButtons: {
        width: '100%',
        gap: 16,
    },
    importButton: {
        backgroundColor: '#007AFF',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 12,
    },
    importIcon: {
        fontSize: 20,
        color: '#fff',
    },
    importButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    restoreButton: {
        backgroundColor: '#1a1a1a',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 12,
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    restoreIcon: {
        fontSize: 20,
        color: '#007AFF',
    },
    restoreButtonText: {
        color: '#007AFF',
        fontSize: 16,
        fontWeight: '600',
    },
    list: {
        padding: 16,
    },
    addButton: {
        backgroundColor: '#1a1a1a',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    addButtonIcon: {
        fontSize: 20,
        color: '#007AFF',
    },
    addButtonText: {
        color: '#007AFF',
        fontSize: 16,
        fontWeight: '600',
    },
    mediaCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    mediaIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 10,
        backgroundColor: '#007AFF20',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    mediaIcon: {
        fontSize: 24,
    },
    mediaInfo: {
        flex: 1,
    },
    mediaName: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    mediaDate: {
        color: '#666',
        fontSize: 12,
    },
    mediaType: {
        color: '#666',
        fontSize: 12,
        textTransform: 'uppercase',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        backgroundColor: '#1a1a1a',
        borderRadius: 20,
        width: '85%',
        maxWidth: 340,
        overflow: 'hidden',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#2a2a2a',
    },
    modalTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    modalClose: {
        color: '#666',
        fontSize: 20,
        fontWeight: '600',
    },
    modalContent: {
        padding: 16,
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#0a0a0a',
        borderRadius: 12,
        marginBottom: 12,
    },
    optionIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#007AFF20',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    optionIcon: {
        fontSize: 24,
    },
    optionTextContainer: {
        flex: 1,
    },
    optionTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    optionDescription: {
        color: '#666',
        fontSize: 12,
    },
    optionArrow: {
        color: '#666',
        fontSize: 18,
    },
    modalCancel: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#2a2a2a',
        alignItems: 'center',
    },
    modalCancelText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '600',
    },
});