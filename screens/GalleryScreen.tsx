import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EncryptionService } from '../services/encryptionService';

interface MediaItem {
    id: string;
    filename: string;
    created_at: string;
}

export default function GalleryScreen({ navigation }: any) {
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [nickname, setNickname] = useState('');

    useEffect(() => {
        loadNickname();
        loadMedia();
    }, []);

    const loadNickname = async () => {
        const service = EncryptionService.getInstance();
        const name = await service.getNickname();
        if (name) setNickname(name);
    };

    const loadMedia = async () => {
        try {
            const savedMedia = await AsyncStorage.getItem('saved_media');
            if (savedMedia) {
                setMedia(JSON.parse(savedMedia));
            }
        } catch (error) {
            console.log('No media yet');
        }
    };

    const addDemoMemory = async () => {
        const newMedia: MediaItem = {
            id: Date.now().toString(),
            filename: `Demo Memory ${media.length + 1}`,
            created_at: new Date().toLocaleDateString(),
        };

        const updatedMedia = [newMedia, ...media];
        setMedia(updatedMedia);
        await AsyncStorage.setItem('saved_media', JSON.stringify(updatedMedia));
        Alert.alert('Success', 'Demo memory added!');
    };

    const handleLogout = async () => {
        Alert.alert('Logout', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await AsyncStorage.removeItem('user_exists');
                    await AsyncStorage.removeItem('user_passphrase');
                    navigation.replace('Welcome');
                },
            },
        ]);
    };

    const renderItem = ({ item }: { item: MediaItem }) => (
        <View style={styles.mediaCard}>
            <View style={styles.placeholderIcon}>
                <Text style={styles.iconText}>📷</Text>
            </View>
            <View style={styles.mediaInfo}>
                <Text style={styles.mediaName}>{item.filename}</Text>
                <Text style={styles.mediaDate}>{item.created_at}</Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.greeting}>Hello, {nickname || 'User'}!</Text>
                <View style={styles.headerButtons}>
                    <TouchableOpacity onPress={addDemoMemory} style={styles.addButton}>
                        <Text style={styles.addButtonText}>+</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutButtonText}>🚪</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={media}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📸</Text>
                        <Text style={styles.emptyText}>No memories yet</Text>
                        <Text style={styles.emptySubtext}>Tap + to add a demo memory</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 20, backgroundColor: '#0a0a0a', borderBottomWidth: 1, borderBottomColor: '#1a1a1a' },
    greeting: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    headerButtons: { flexDirection: 'row', gap: 12 },
    addButton: { backgroundColor: '#007AFF', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
    addButtonText: { fontSize: 28, color: '#fff', fontWeight: '600' },
    logoutButton: { backgroundColor: '#1a1a1a', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
    logoutButtonText: { fontSize: 24 },
    list: { padding: 16 },
    mediaCard: { flexDirection: 'row', backgroundColor: '#1a1a1a', borderRadius: 12, marginBottom: 12, padding: 12, alignItems: 'center' },
    placeholderIcon: { width: 60, height: 60, borderRadius: 8, backgroundColor: '#333', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    iconText: { fontSize: 30 },
    mediaInfo: { flex: 1 },
    mediaName: { color: '#fff', fontSize: 16, fontWeight: '500', marginBottom: 4 },
    mediaDate: { color: '#666', fontSize: 12 },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
    emptyIcon: { fontSize: 64, marginBottom: 16 },
    emptyText: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 8 },
    emptySubtext: { color: '#666', fontSize: 14, textAlign: 'center' },
});