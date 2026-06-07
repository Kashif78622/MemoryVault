import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    Modal,
    Image,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as VideoThumbnails from 'expo-video-thumbnails';
import * as DocumentPicker from 'expo-document-picker';
import { CustomAlert } from '../components/CustomAlert';
import { PassphrasePrompt } from '../components/PassphrasePrompt';
import { ProgressOverlay } from '../components/ProgressOverlay';
import { AppIcon } from '../components/AppIcon';
import { ScreenBackground } from '../components/ScreenBackground';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import { CategoryManageModal } from '../components/CategoryManageModal';
import { CategoryPickerModal } from '../components/CategoryPickerModal';
import { MediaPreviewModal } from '../components/MediaPreviewModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EncryptionService } from '../services/encryptionService';
import { BackupService } from '../services/backupService';
import { persistMediaFromUri } from '../services/mediaStorageService';
import { yieldToUI } from '../utils/ui';
import {
    MediaItemWithThumbnail,
    CategoryType,
    CategoryItem,
} from '../types/vault';
import { galleryStyles as styles, NUM_COLUMNS } from './galleryStyles';
import { colors } from '../theme';

const EMPTY_CATEGORY_IDS: string[] = [];

type ConfirmConfig = {
    title: string;
    message: string;
    variant: 'default' | 'destructive';
    confirmLabel: string;
    icon?: 'log-out-outline' | 'trash-outline' | 'warning-outline';
    onConfirm: () => void;
};

type PickerMode = 'import' | 'assign' | 'bulk' | null;

export default function GalleryScreen({ navigation }: any) {
    const [nickname, setNickname] = useState('');
    const [media, setMedia] = useState<MediaItemWithThumbnail[]>([]);
    const [categoryTypes, setCategoryTypes] = useState<CategoryType[]>([]);
    const [categoryItems, setCategoryItems] = useState<CategoryItem[]>([]);
    const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

    const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [showRestoreModal, setShowRestoreModal] = useState(false);
    const [showBackupModal, setShowBackupModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [showCategoryManage, setShowCategoryManage] = useState(false);
    const [previewVisible, setPreviewVisible] = useState(false);
    const [currentPreviewIndex, setCurrentPreviewIndex] = useState(0);
    const [refreshing, setRefreshing] = useState(false);

    const [exportProgress, setExportProgress] = useState(0);
    const [exportTotal, setExportTotal] = useState(0);
    const [showExportProgress, setShowExportProgress] = useState(false);
    const [backupProgressVisible, setBackupProgressVisible] = useState(false);
    const [backupProgressCurrent, setBackupProgressCurrent] = useState(0);
    const [backupProgressTotal, setBackupProgressTotal] = useState(1);
    const [backupProgressMessage, setBackupProgressMessage] = useState('');
    const [backupProgressMinimized, setBackupProgressMinimized] = useState(true);
    const [showImportProgress, setShowImportProgress] = useState(false);
    const [importProgress, setImportProgress] = useState(0);
    const [importTotal, setImportTotal] = useState(0);
    const [importMessage, setImportMessage] = useState('');
    const [isBackupRunning, setIsBackupRunning] = useState(false);
    const [restoreProgressVisible, setRestoreProgressVisible] = useState(false);
    const [restoreProgressCurrent, setRestoreProgressCurrent] = useState(0);
    const [restoreProgressTotal, setRestoreProgressTotal] = useState(1);
    const [restoreProgressMessage, setRestoreProgressMessage] = useState('');

    const [alertVisible, setAlertVisible] = useState(false);
    const [alertType, setAlertType] = useState<'success' | 'error' | 'info' | 'loading'>('info');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');

    const [backupFilePath, setBackupFilePath] = useState<string | null>(null);
    const [showBackupOptions, setShowBackupOptions] = useState(false);
    const [showPassphrasePrompt, setShowPassphrasePrompt] = useState(false);
    const [pendingRestoreUri, setPendingRestoreUri] = useState<string | null>(null);

    const [pickerMode, setPickerMode] = useState<PickerMode>(null);
    const [pendingImportIds, setPendingImportIds] = useState<string[]>([]);
    const [assigningMediaId, setAssigningMediaId] = useState<string | null>(null);
    const [confirmConfig, setConfirmConfig] = useState<ConfirmConfig | null>(null);

    const encryptionService = EncryptionService.getInstance();
    const backupService = BackupService.getInstance();

    const displayMedia = useMemo(() => {
        if (selectedItemId) {
            return media.filter((m) => m.categoryItemIds?.includes(selectedItemId));
        }
        if (selectedTypeId) {
            const typeItemIds = new Set(
                categoryItems.filter((i) => i.typeId === selectedTypeId).map((i) => i.id)
            );
            return media.filter((m) =>
                m.categoryItemIds?.some((id) => typeItemIds.has(id))
            );
        }
        return media;
    }, [media, selectedTypeId, selectedItemId, categoryItems]);

    useEffect(() => {
        loadUserData();
        loadMedia();
        loadCategories();
        requestMediaPermissions();
    }, []);

    const loadCategories = async () => {
        const types = await encryptionService.getCategoryTypes();
        const items = await encryptionService.getCategoryItems();
        setCategoryTypes(types);
        setCategoryItems(items);
    };

    const requestMediaPermissions = async () => {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== 'granted') {
            showAlert('info', 'Permission Needed', 'Storage permission is needed to save backups', true);
        }
    };

    const loadUserData = async () => {
        const name = await encryptionService.getNickname();
        setNickname(name || 'User');
    };

    const loadMedia = async () => {
        const savedMedia = await encryptionService.getMedia();
        const mediaWithThumbs = await Promise.all(
            savedMedia.map(async (item) => {
                if (item.type === 'video' && !('thumbnail' in item)) {
                    try {
                        const { uri } = await VideoThumbnails.getThumbnailAsync(item.uri!, {
                            time: 1000,
                            quality: 0.5,
                        });
                        return { ...item, thumbnail: uri };
                    } catch {
                        return item;
                    }
                }
                return item;
            })
        );
        setMedia(mediaWithThumbs);
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadMedia();
        await loadCategories();
        setRefreshing(false);
    }, []);

    const showAlert = (
        type: 'success' | 'error' | 'info' | 'loading',
        title: string,
        message: string,
        autoClose?: boolean
    ) => {
        setAlertType(type);
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertVisible(true);
        if (autoClose && type !== 'loading') {
            setTimeout(() => setAlertVisible(false), 2000);
        }
    };

    const getCategoryLabel = (item: MediaItemWithThumbnail): string => {
        const ids = item.categoryItemIds ?? [];
        if (ids.length === 0) return '';
        return ids
            .map((id) => categoryItems.find((i) => i.id === id)?.name)
            .filter(Boolean)
            .join(' · ');
    };

    const requestImagePickerPermissions = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            showAlert('error', 'Permission Needed', 'Please grant permission to access your media library', true);
            return false;
        }
        return true;
    };

    const importFromDevice = async () => {
        const hasPermission = await requestImagePickerPermissions();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.All,
                quality: 1,
                allowsMultipleSelection: true,
            });

            if (result.canceled || result.assets.length === 0) return;

            const assets = result.assets;
            setShowImportProgress(true);
            setImportProgress(0);
            setImportTotal(assets.length);
            setImportMessage('Starting import...');
            await yieldToUI();

            const importedIds: string[] = [];

            for (let i = 0; i < assets.length; i++) {
                const asset = assets[i];
                setImportProgress(i + 1);
                setImportMessage(`Importing ${i + 1} of ${assets.length}...`);
                await yieldToUI();

                const id = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
                const filename = asset.fileName || `memory_${Date.now()}`;

                try {
                    const persistedUri = await persistMediaFromUri(asset.uri, id, filename);
                    const newMedia: MediaItemWithThumbnail = {
                        id,
                        filename,
                        uri: persistedUri,
                        created_at: new Date().toISOString(),
                        type: asset.type === 'video' ? 'video' : 'image',
                        categoryItemIds: [],
                    };

                    if (asset.type === 'video') {
                        try {
                            const { uri } = await VideoThumbnails.getThumbnailAsync(persistedUri, {
                                time: 1000,
                                quality: 0.5,
                            });
                            newMedia.thumbnail = uri;
                        } catch {
                            /* thumbnail optional */
                        }
                    }

                    await encryptionService.saveMedia(newMedia);
                    importedIds.push(id);
                } catch (error) {
                    console.error('Failed to import asset:', error);
                }
                await yieldToUI();
            }

            setShowImportProgress(false);
            await loadMedia();

            if (importedIds.length > 0) {
                setPendingImportIds(importedIds);
                setPickerMode('import');
            } else {
                showAlert('error', 'Import Failed', 'Could not import selected files', true);
            }
        } catch {
            setShowImportProgress(false);
            showAlert('error', 'Error', 'Failed to import memories', true);
        }
    };

    const handleImportCategoryConfirm = async (categoryItemIds: string[]) => {
        for (const id of pendingImportIds) {
            await encryptionService.assignMediaCategories(id, categoryItemIds);
        }
        setPendingImportIds([]);
        setPickerMode(null);
        await loadMedia();
        if (categoryItemIds.length > 0) {
            showAlert('success', 'Categories Assigned', 'Memories organized successfully', true);
        }
    };

    const handleAssignCategoryConfirm = async (categoryItemIds: string[]) => {
        if (assigningMediaId) {
            await encryptionService.assignMediaCategories(assigningMediaId, categoryItemIds);
            await loadMedia();
            showAlert('success', 'Updated', 'Categories updated for this memory', true);
        }
        setAssigningMediaId(null);
        setPickerMode(null);
    };

    const handleBulkCategoryConfirm = async (categoryItemIds: string[]) => {
        const selectedIds = Array.from(selectedItems);
        for (const id of selectedIds) {
            const item = media.find((m) => m.id === id);
            const mergedIds = [...new Set([...(item?.categoryItemIds ?? []), ...categoryItemIds])];
            await encryptionService.assignMediaCategories(id, mergedIds);
        }
        setPickerMode(null);
        setSelectedItems(new Set());
        setIsSelectionMode(false);
        await loadMedia();
        if (categoryItemIds.length > 0) {
            showAlert(
                'success',
                'Categories Assigned',
                `${selectedIds.length} ${selectedIds.length === 1 ? 'memory' : 'memories'} updated`,
                true
            );
        }
    };

    const saveToDeviceStorage = async (
        uri: string,
        album: MediaLibrary.Album | null
    ): Promise<{ success: boolean; album: MediaLibrary.Album | null }> => {
        try {
            if (!album) {
                const asset = await MediaLibrary.createAssetAsync(uri);
                const newAlbum = await MediaLibrary.createAlbumAsync('Memories', asset, false);
                return { success: true, album: newAlbum };
            }
            await MediaLibrary.createAssetAsync(uri, album);
            return { success: true, album };
        } catch (error) {
            console.error('Error saving to device:', error);
            return { success: false, album };
        }
    };

    const requestExportPermission = async (): Promise<boolean> => {
        const { status } = await MediaLibrary.requestPermissionsAsync(true);
        if (status !== 'granted') {
            showAlert('error', 'Permission Required', 'Please grant storage permission to export memories', true);
            return false;
        }
        return true;
    };

    const handleBulkExport = async () => {
        setShowExportModal(false);
        const hasPermission = await requestExportPermission();
        if (!hasPermission) return;

        const itemsToExport = media.filter((item) => selectedItems.has(item.id));
        if (itemsToExport.length === 0) return;

        setShowExportProgress(true);
        setExportProgress(0);
        setExportTotal(itemsToExport.length);
        await yieldToUI();

        let exportCount = 0;
        let failCount = 0;
        let album: MediaLibrary.Album | null = await MediaLibrary.getAlbumAsync('Memories');

        for (let i = 0; i < itemsToExport.length; i++) {
            const mediaItem = itemsToExport[i];
            setExportProgress(i + 1);
            await yieldToUI();
            if (mediaItem?.uri) {
                const result = await saveToDeviceStorage(mediaItem.uri, album);
                album = result.album;
                if (result.success) exportCount++;
                else failCount++;
            } else {
                failCount++;
            }
        }

        setShowExportProgress(false);
        if (exportCount > 0) {
            showAlert('success', 'Export Complete', `${exportCount} file(s) saved to DCIM/Memories`, true);
        }
        if (failCount > 0) {
            showAlert('error', 'Export Failed', `${failCount} file(s) failed to export`, true);
        }
        setSelectedItems(new Set());
        setIsSelectionMode(false);
    };

    const handleExportSingle = async (mediaItem: MediaItemWithThumbnail) => {
        const hasPermission = await requestExportPermission();
        if (!hasPermission) return;
        try {
            const album = await MediaLibrary.getAlbumAsync('Memories');
            const result = await saveToDeviceStorage(mediaItem.uri!, album);
            if (result.success) {
                showAlert('success', 'Exported!', 'File saved to DCIM/Memories', true);
            } else {
                showAlert('error', 'Export Failed', 'Could not save file', true);
            }
        } catch {
            showAlert('error', 'Export Failed', 'An error occurred', true);
        }
    };

    const handleLocalBackup = async () => {
        if (isBackupRunning) return;
        setShowBackupModal(false);
        setIsBackupRunning(true);
        setBackupProgressVisible(true);
        setBackupProgressMinimized(true);
        setBackupProgressCurrent(0);
        setBackupProgressTotal(1);
        setBackupProgressMessage('Starting backup...');
        await yieldToUI();

        try {
            const result = await backupService.createLocalBackup((progress) => {
                setBackupProgressCurrent(progress.current);
                setBackupProgressTotal(progress.total);
                setBackupProgressMessage(progress.message);
            });
            setBackupProgressMessage('Backup complete');
            await yieldToUI();
            if (result.success && result.path) {
                setBackupFilePath(result.path);
                setShowBackupOptions(true);
            } else {
                showAlert('error', 'Backup Failed', result.error || 'Could not create backup', true);
            }
        } catch {
            showAlert('error', 'Backup Failed', 'An unexpected error occurred', true);
        } finally {
            await new Promise((resolve) => setTimeout(resolve, 400));
            setIsBackupRunning(false);
            setBackupProgressVisible(false);
        }
    };

    const handleSaveBackup = async () => {
        if (!backupFilePath) {
            showAlert('error', 'Error', 'No backup file found', true);
            return;
        }
        setShowBackupOptions(false);
        try {
            const result = await backupService.saveBackupToUserDirectory(backupFilePath);
            if (result.cancelled) return;
            if (result.success) {
                showAlert('success', 'Backup Saved!', 'Backup saved to your selected folder', true);
            } else {
                showAlert('error', 'Save Failed', result.error || 'Could not save backup', true);
            }
        } catch {
            showAlert('error', 'Save Failed', 'An error occurred', true);
        }
    };

    const handleShareBackup = async () => {
        if (!backupFilePath) {
            showAlert('error', 'Error', 'No backup file found', true);
            return;
        }
        setShowBackupOptions(false);
        showAlert('loading', 'Preparing', 'Preparing backup for sharing...');
        try {
            const result = await backupService.shareBackup(backupFilePath);
            setAlertVisible(false);
            if (result.success) {
                showAlert('success', 'Backup Shared!', 'Backup file shared successfully', true);
            } else {
                showAlert('error', 'Share Failed', result.error || 'Could not share backup', true);
            }
        } catch {
            setAlertVisible(false);
            showAlert('error', 'Share Failed', 'An error occurred', true);
        }
    };

    const handleGoogleDriveBackup = async () => {
        if (isBackupRunning) return;

        setShowBackupModal(false);
        setIsBackupRunning(true);
        setBackupProgressVisible(true);
        setBackupProgressMinimized(true);
        setBackupProgressCurrent(0);
        setBackupProgressTotal(1);
        setBackupProgressMessage('Creating backup...');
        await yieldToUI();

        try {
            const result = await backupService.backupToGoogleDrive((progress) => {
                setBackupProgressCurrent(progress.current);
                setBackupProgressTotal(progress.total);
                setBackupProgressMessage(progress.message);
            });

            if (result.cancelled) {
                return;
            }

            if (result.success) {
                showAlert(
                    'success',
                    'Save to Google Drive',
                    'Choose Google Drive in the share menu to save your backup file.',
                    true
                );
            } else {
                showAlert('error', 'Backup Failed', result.error || 'Could not create backup', true);
            }
        } catch {
            showAlert('error', 'Backup Failed', 'An unexpected error occurred', true);
        } finally {
            await new Promise((resolve) => setTimeout(resolve, 400));
            setIsBackupRunning(false);
            setBackupProgressVisible(false);
        }
    };

    const handleMediaPress = (index: number) => {
        if (isSelectionMode) {
            handleSelectItem(displayMedia[index].id);
        } else {
            setCurrentPreviewIndex(index);
            setPreviewVisible(true);
        }
    };

    const handleLongPress = (itemId: string) => {
        if (!isSelectionMode) {
            setIsSelectionMode(true);
            setSelectedItems(new Set([itemId]));
        } else {
            handleSelectItem(itemId);
        }
    };

    const handleSelectItem = (itemId: string) => {
        const newSelected = new Set(selectedItems);
        if (newSelected.has(itemId)) {
            newSelected.delete(itemId);
            if (newSelected.size === 0) setIsSelectionMode(false);
        } else {
            newSelected.add(itemId);
        }
        setSelectedItems(newSelected);
    };

    const handleDeleteSelected = () => {
        const count = selectedItems.size;
        setConfirmConfig({
            title: 'Delete Memories',
            message: `Delete ${count} memory(ies)? This cannot be undone.`,
            variant: 'destructive',
            confirmLabel: 'Delete',
            icon: 'trash-outline',
            onConfirm: async () => {
                const remainingMedia = media.filter((item) => !selectedItems.has(item.id));
                await encryptionService.updateMedia(remainingMedia);
                setMedia(remainingMedia);
                setSelectedItems(new Set());
                setIsSelectionMode(false);
                showAlert('success', 'Deleted', `${count} memory(ies) deleted`, true);
            },
        });
    };

    const handleSelectAll = () => {
        setSelectedItems(new Set(displayMedia.map((item) => item.id)));
    };

    const restoreFromLocal = async () => {
        setShowRestoreModal(false);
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

    const handleRestoreWithPassphrase = async (passphrase: string) => {
        setShowPassphrasePrompt(false);
        if (!passphrase || !pendingRestoreUri) {
            showAlert('error', 'Error', 'Passphrase and backup file are required', true);
            return;
        }

        setRestoreProgressVisible(true);
        setRestoreProgressCurrent(0);
        setRestoreProgressTotal(1);
        setRestoreProgressMessage('Starting restore...');

        try {
            const restoreResult = await backupService.restoreFromBackup(
                pendingRestoreUri,
                passphrase,
                (progress) => {
                    setRestoreProgressCurrent(progress.current);
                    setRestoreProgressTotal(progress.total);
                    setRestoreProgressMessage(progress.message);
                }
            );

            if (restoreResult.success) {
                await loadUserData();
                await loadMedia();
                await loadCategories();
                showAlert('success', 'Restored!', restoreResult.message || 'Backup restored successfully', true);
            } else {
                showAlert('error', 'Restore Failed', restoreResult.error || 'Could not restore backup', true);
            }
        } catch {
            showAlert('error', 'Restore Failed', 'An error occurred', true);
        } finally {
            setPendingRestoreUri(null);
            setRestoreProgressVisible(false);
        }
    };

    const restoreFromGoogleDrive = async () => {
        setShowRestoreModal(false);
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: '*/*',
                copyToCacheDirectory: true,
            });
            if (result.canceled || !result.assets?.[0]) return;
            setPendingRestoreUri(result.assets[0].uri);
            setShowPassphrasePrompt(true);
        } catch {
            showAlert('error', 'Error', 'Failed to open file picker. Choose Google Drive and select your .mvault backup.', true);
        }
    };

    const handleLogout = () => {
        setConfirmConfig({
            title: 'Logout',
            message: 'Are you sure you want to logout from your vault?',
            variant: 'destructive',
            confirmLabel: 'Logout',
            icon: 'log-out-outline',
            onConfirm: async () => {
                await encryptionService.logout();
                navigation.replace('Login');
            },
        });
    };

    const handleAddCategoryType = async (name: string) => {
        const result = await encryptionService.addCategoryType(name);
        if (result) {
            await loadCategories();
            return true;
        }
        return false;
    };

    const handleDeleteCategoryType = async (typeId: string) => {
        await encryptionService.deleteCategoryType(typeId);
        if (selectedTypeId === typeId) {
            setSelectedTypeId(null);
            setSelectedItemId(null);
        }
        await loadCategories();
        await loadMedia();
    };

    const handleAddCategoryItem = async (typeId: string, name: string) => {
        const result = await encryptionService.addCategoryItem(typeId, name);
        if (result) {
            await loadCategories();
            return true;
        }
        return false;
    };

    const handleDeleteCategoryItem = async (itemId: string) => {
        await encryptionService.deleteCategoryItem(itemId);
        if (selectedItemId === itemId) setSelectedItemId(null);
        await loadCategories();
        await loadMedia();
    };

    const renderGridItem = ({ item, index }: { item: MediaItemWithThumbnail; index: number }) => {
        const isSelected = selectedItems.has(item.id);
        const thumbnailUri = item.thumbnail || item.uri;
        const hasCategory = (item.categoryItemIds?.length ?? 0) > 0;

        return (
            <TouchableOpacity
                style={[styles.gridTile, isSelected && styles.gridTileSelected]}
                onPress={() => handleMediaPress(index)}
                onLongPress={() => handleLongPress(item.id)}
                activeOpacity={0.85}
            >
                <Image source={{ uri: thumbnailUri }} style={styles.gridThumbnail} />
                {item.type === 'video' && (
                    <View style={styles.videoBadge}>
                        <AppIcon name="play" size={12} color={colors.textInverse} />
                    </View>
                )}
                {hasCategory && !isSelectionMode && <View style={styles.categoryDot} />}
                {isSelectionMode && (
                    <View style={styles.selectionOverlay}>
                        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                            {isSelected && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.headerLeft}>
                <Text style={styles.greeting}>Gallery</Text>
                <Text style={styles.stats}>
                    {displayMedia.length} of {media.length} memories
                    {selectedItemId || selectedTypeId ? ' · filtered' : ''}
                </Text>
            </View>
            <View style={styles.headerButtons}>
                <TouchableOpacity
                    style={[styles.iconButton, styles.iconButtonPrimary]}
                    onPress={() => setShowBackupModal(true)}
                >
                    <AppIcon name="cloud-upload-outline" size={20} color={colors.primaryLight} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton} onPress={handleLogout}>
                    <AppIcon name="log-out-outline" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderSelectionBar = () =>
        isSelectionMode ? (
            <View style={styles.selectionBar}>
                <TouchableOpacity style={styles.selectionButton} onPress={handleSelectAll}>
                    <Text style={styles.selectionButtonText}>All</Text>
                </TouchableOpacity>
                <View style={styles.selectionDivider} />
                <TouchableOpacity style={styles.selectionButton} onPress={() => setShowExportModal(true)}>
                    <View style={styles.selectionButtonContent}>
                        <AppIcon name="share-outline" size={15} color={colors.primaryLight} />
                        <Text style={styles.selectionButtonText}>Export</Text>
                    </View>
                </TouchableOpacity>
                <View style={styles.selectionDivider} />
                <TouchableOpacity
                    style={styles.selectionButton}
                    onPress={() => setPickerMode('bulk')}
                    disabled={selectedItems.size === 0}
                >
                    <View style={styles.selectionButtonContent}>
                        <AppIcon name="pricetags-outline" size={15} color={colors.primaryLight} />
                        <Text style={styles.selectionButtonText}>Category</Text>
                    </View>
                </TouchableOpacity>
                <View style={styles.selectionDivider} />
                <TouchableOpacity style={styles.selectionButton} onPress={handleDeleteSelected}>
                    <View style={styles.selectionButtonContent}>
                        <AppIcon name="trash-outline" size={15} color={colors.error} />
                        <Text style={[styles.selectionButtonText, styles.deleteButtonText]}>Delete</Text>
                    </View>
                </TouchableOpacity>
                <View style={styles.selectionDivider} />
                <TouchableOpacity
                    style={styles.selectionButton}
                    onPress={() => {
                        setSelectedItems(new Set());
                        setIsSelectionMode(false);
                    }}
                >
                    <Text style={styles.selectionButtonText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        ) : null;

    const renderModals = () => (
        <>
            <Modal visible={showRestoreModal} transparent animationType="fade" onRequestClose={() => setShowRestoreModal(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Restore Vault</Text>
                            <TouchableOpacity onPress={() => setShowRestoreModal(false)}>
                                <AppIcon name="close" size={24} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.modalContent}>
                            <TouchableOpacity style={styles.modalOption} onPress={restoreFromLocal}>
                                <View style={styles.optionIconContainer}>
                                    <AppIcon name="folder-open-outline" size={24} color={colors.primaryLight} />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>Local Backup</Text>
                                    <Text style={styles.optionDescription}>Restore from .mvault file</Text>
                                </View>
                                <AppIcon name="chevron-forward" size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalOption} onPress={restoreFromGoogleDrive}>
                                <View style={styles.optionIconContainer}>
                                    <AppIcon name="cloud-outline" size={24} color={colors.primaryLight} />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>Google Drive</Text>
                                    <Text style={styles.optionDescription}>Open Drive and select your .mvault backup</Text>
                                </View>
                                <AppIcon name="chevron-forward" size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.modalCancel} onPress={() => setShowRestoreModal(false)}>
                            <Text style={styles.modalCancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal visible={showBackupModal} transparent animationType="fade" onRequestClose={() => setShowBackupModal(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Backup Vault</Text>
                            <TouchableOpacity onPress={() => setShowBackupModal(false)}>
                                <AppIcon name="close" size={24} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.modalContent}>
                            <TouchableOpacity style={styles.modalOption} onPress={handleLocalBackup} disabled={isBackupRunning}>
                                <View style={styles.optionIconContainer}>
                                    <AppIcon name="folder-open-outline" size={24} color={colors.primaryLight} />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>Local Backup</Text>
                                    <Text style={styles.optionDescription}>Save encrypted .mvault file</Text>
                                </View>
                                <AppIcon name="chevron-forward" size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalOption} onPress={handleGoogleDriveBackup}>
                                <View style={styles.optionIconContainer}>
                                    <AppIcon name="cloud-outline" size={24} color={colors.primaryLight} />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>Google Drive</Text>
                                    <Text style={styles.optionDescription}>Save backup via Google Drive app</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.modalCancel} onPress={() => setShowBackupModal(false)}>
                            <Text style={styles.modalCancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal visible={showExportModal} transparent animationType="fade" onRequestClose={() => setShowExportModal(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Export Memories</Text>
                            <TouchableOpacity onPress={() => setShowExportModal(false)}>
                                <AppIcon name="close" size={24} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.modalContent}>
                            <Text style={styles.exportInfo}>
                                Export {selectedItems.size} file(s) to DCIM/Memories
                            </Text>
                            <TouchableOpacity style={styles.modalOption} onPress={handleBulkExport}>
                                <View style={styles.optionIconContainer}>
                                    <AppIcon name="share-outline" size={24} color={colors.primaryLight} />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>Confirm Export</Text>
                                    <Text style={styles.optionDescription}>Save to device storage</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.modalCancel} onPress={() => setShowExportModal(false)}>
                            <Text style={styles.modalCancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal visible={showBackupOptions} transparent animationType="fade" onRequestClose={() => setShowBackupOptions(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Backup Created</Text>
                            <TouchableOpacity onPress={() => setShowBackupOptions(false)}>
                                <AppIcon name="close" size={24} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.modalContent}>
                            <Text style={styles.backupSuccessText}>Your backup is saved in the app.</Text>
                            <TouchableOpacity style={styles.modalOption} onPress={handleSaveBackup}>
                                <View style={styles.optionIconContainer}>
                                    <AppIcon name="save-outline" size={24} color={colors.primaryLight} />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>Save to Folder</Text>
                                    <Text style={styles.optionDescription}>Choose where to save .mvault</Text>
                                </View>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalOption} onPress={handleShareBackup}>
                                <View style={styles.optionIconContainer}>
                                    <AppIcon name="share-outline" size={24} color={colors.primaryLight} />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>Share</Text>
                                    <Text style={styles.optionDescription}>Email, cloud, etc.</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                            style={styles.modalCancel}
                            onPress={() => {
                                setShowBackupOptions(false);
                                setBackupFilePath(null);
                            }}
                        >
                            <Text style={styles.modalCancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </>
    );

    const renderProgressOverlays = () => (
        <>
            <ProgressOverlay
                visible={showImportProgress}
                title="Importing"
                current={importProgress}
                total={importTotal}
                subtitle={importMessage}
                minimized
                icon="download-outline"
            />
            <ProgressOverlay
                visible={showExportProgress}
                title="Exporting"
                current={exportProgress}
                total={exportTotal}
                subtitle={`${exportProgress} of ${exportTotal}`}
                minimized
                icon="share-outline"
            />
            <ProgressOverlay
                visible={backupProgressVisible}
                title="Creating Backup"
                current={backupProgressCurrent}
                total={backupProgressTotal}
                subtitle={backupProgressMessage}
                minimized={backupProgressMinimized}
                icon="cloud-upload-outline"
                onToggleMinimize={() => setBackupProgressMinimized((p) => !p)}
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
        </>
    );

    const renderConfirmDialog = () => (
        <ConfirmDialog
            visible={confirmConfig !== null}
            title={confirmConfig?.title ?? ''}
            message={confirmConfig?.message ?? ''}
            variant={confirmConfig?.variant ?? 'default'}
            confirmLabel={confirmConfig?.confirmLabel ?? 'Confirm'}
            icon={confirmConfig?.icon}
            onConfirm={() => {
                const action = confirmConfig?.onConfirm;
                setConfirmConfig(null);
                action?.();
            }}
            onCancel={() => setConfirmConfig(null)}
        />
    );

    const assigningItem = assigningMediaId
        ? media.find((m) => m.id === assigningMediaId)
        : null;

    if (media.length === 0) {
        return (
            <ScreenBackground>
                <SafeAreaView style={styles.container}>
                    {renderHeader()}
                    <CategoryFilterBar
                        categoryTypes={categoryTypes}
                        categoryItems={categoryItems}
                        selectedTypeId={selectedTypeId}
                        selectedItemId={selectedItemId}
                        onSelectType={setSelectedTypeId}
                        onSelectItem={setSelectedItemId}
                        onManagePress={() => setShowCategoryManage(true)}
                    />
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconContainer}>
                            <AppIcon name="images-outline" size={48} color={colors.primaryLight} />
                        </View>
                        <Text style={styles.emptyTitle}>Your Gallery is Empty</Text>
                        <Text style={styles.emptySubtitle}>
                            Import photos and videos, organize them with categories, and keep them secure.
                        </Text>
                        <View style={styles.actionButtons}>
                            <TouchableOpacity style={styles.primaryAction} onPress={importFromDevice}>
                                <AppIcon name="add" size={22} color={colors.textInverse} />
                                <Text style={styles.primaryActionText}>Import Memories</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.secondaryAction} onPress={() => setShowRestoreModal(true)}>
                                <AppIcon name="refresh-outline" size={20} color={colors.primaryLight} />
                                <Text style={styles.secondaryActionText}>Restore from Backup</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                    {renderModals()}
                    {renderProgressOverlays()}
                    <CustomAlert visible={alertVisible} type={alertType} title={alertTitle} message={alertMessage} onClose={() => setAlertVisible(false)} />
                    <PassphrasePrompt visible={showPassphrasePrompt} title="Enter Passphrase" message="Enter the passphrase for this backup" onCancel={() => { setShowPassphrasePrompt(false); setPendingRestoreUri(null); }} onSubmit={handleRestoreWithPassphrase} />
                    <CategoryManageModal visible={showCategoryManage} categoryTypes={categoryTypes} categoryItems={categoryItems} onClose={() => setShowCategoryManage(false)} onAddType={handleAddCategoryType} onDeleteType={handleDeleteCategoryType} onAddItem={handleAddCategoryItem} onDeleteItem={handleDeleteCategoryItem} />
                    <CategoryPickerModal visible={pickerMode === 'import'} categoryTypes={categoryTypes} categoryItems={categoryItems} title="Organize Import" subtitle="Assign categories to your newly imported memories" onConfirm={handleImportCategoryConfirm} onSkip={() => { setPendingImportIds([]); setPickerMode(null); }} onCancel={() => { setPendingImportIds([]); setPickerMode(null); }} />
                    {renderConfirmDialog()}
                </SafeAreaView>
            </ScreenBackground>
        );
    }

    return (
        <ScreenBackground>
            <SafeAreaView style={styles.container}>
                {renderHeader()}
                <CategoryFilterBar
                    categoryTypes={categoryTypes}
                    categoryItems={categoryItems}
                    selectedTypeId={selectedTypeId}
                    selectedItemId={selectedItemId}
                    onSelectType={setSelectedTypeId}
                    onSelectItem={setSelectedItemId}
                    onManagePress={() => setShowCategoryManage(true)}
                />
                {renderSelectionBar()}

                {displayMedia.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <AppIcon name="filter-outline" size={40} color={colors.textMuted} />
                        <Text style={[styles.emptyTitle, { marginTop: 16, fontSize: 18 }]}>No memories in this category</Text>
                        <Text style={styles.emptySubtitle}>Try another filter or assign memories to this category.</Text>
                        <TouchableOpacity
                            style={styles.secondaryAction}
                            onPress={() => { setSelectedTypeId(null); setSelectedItemId(null); }}
                        >
                            <Text style={styles.secondaryActionText}>Show All Memories</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <FlatList
                        data={displayMedia}
                        keyExtractor={(item) => item.id}
                        renderItem={renderGridItem}
                        numColumns={NUM_COLUMNS}
                        key={`grid-${NUM_COLUMNS}`}
                        contentContainerStyle={styles.list}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
                        }
                    />
                )}

                {!isSelectionMode && (
                    <>
                        <TouchableOpacity style={[styles.fab, styles.fabSecondary]} onPress={() => setShowCategoryManage(true)}>
                            <AppIcon name="pricetags-outline" size={22} color={colors.primaryLight} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.fab} onPress={importFromDevice}>
                            <AppIcon name="add" size={28} color={colors.textInverse} />
                        </TouchableOpacity>
                    </>
                )}

                <MediaPreviewModal
                    visible={previewVisible}
                    media={displayMedia}
                    initialIndex={currentPreviewIndex}
                    onClose={() => { setPreviewVisible(false); setCurrentPreviewIndex(0); }}
                    onIndexChange={setCurrentPreviewIndex}
                    onExport={handleExportSingle}
                    onAssignCategories={(item) => { setAssigningMediaId(item.id); setPickerMode('assign'); }}
                    getCategoryLabel={getCategoryLabel}
                />

                {renderModals()}
                {renderProgressOverlays()}
                <CustomAlert visible={alertVisible} type={alertType} title={alertTitle} message={alertMessage} onClose={() => setAlertVisible(false)} />
                <PassphrasePrompt visible={showPassphrasePrompt} title="Enter Passphrase" message="Enter the passphrase for this backup" onCancel={() => { setShowPassphrasePrompt(false); setPendingRestoreUri(null); }} onSubmit={handleRestoreWithPassphrase} />
                <CategoryManageModal visible={showCategoryManage} categoryTypes={categoryTypes} categoryItems={categoryItems} onClose={() => setShowCategoryManage(false)} onAddType={handleAddCategoryType} onDeleteType={handleDeleteCategoryType} onAddItem={handleAddCategoryItem} onDeleteItem={handleDeleteCategoryItem} />
                <CategoryPickerModal
                    visible={pickerMode === 'import'}
                    categoryTypes={categoryTypes}
                    categoryItems={categoryItems}
                    title="Organize Import"
                    subtitle="Assign categories to your newly imported memories"
                    onConfirm={handleImportCategoryConfirm}
                    onSkip={() => { setPendingImportIds([]); setPickerMode(null); }}
                    onCancel={() => { setPendingImportIds([]); setPickerMode(null); }}
                />
                <CategoryPickerModal
                    visible={pickerMode === 'assign'}
                    categoryTypes={categoryTypes}
                    categoryItems={categoryItems}
                    initialSelectedIds={assigningItem?.categoryItemIds ?? EMPTY_CATEGORY_IDS}
                    title="Edit Categories"
                    subtitle="Choose categories for this memory"
                    allowSkip={false}
                    onConfirm={handleAssignCategoryConfirm}
                    onCancel={() => { setAssigningMediaId(null); setPickerMode(null); }}
                />
                <CategoryPickerModal
                    visible={pickerMode === 'bulk'}
                    categoryTypes={categoryTypes}
                    categoryItems={categoryItems}
                    title="Assign Categories"
                    subtitle={`Add categories to ${selectedItems.size} selected ${selectedItems.size === 1 ? 'memory' : 'memories'}`}
                    allowSkip={false}
                    onConfirm={handleBulkCategoryConfirm}
                    onCancel={() => setPickerMode(null)}
                />
                {renderConfirmDialog()}
            </SafeAreaView>
        </ScreenBackground>
    );
}
