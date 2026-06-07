import { File, Directory, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { EncryptionService, UserData } from './encryptionService';
import { CategoryType, CategoryItem, normalizeUserData } from '../types/vault';
import { getMemoriesDirectory, readMediaFileAsBase64 } from './mediaStorageService';
import { yieldToUI } from '../utils/ui';

export interface BackupProgress {
    stage: 'reading' | 'encrypting' | 'writing';
    current: number;
    total: number;
    message: string;
}

export interface RestoreProgress {
    stage: 'decrypting' | 'restoring_media' | 'finalizing';
    current: number;
    total: number;
    message: string;
}

export type BackupProgressCallback = (progress: BackupProgress) => void;
export type RestoreProgressCallback = (progress: RestoreProgress) => void;

export interface BackupMediaItem {
    id: string;
    filename: string;
    created_at: string;
    type: 'image' | 'video';
    contentBase64?: string;
    categoryItemIds?: string[];
}

export interface BackupData {
    version: string;
    timestamp: string;
    userData: {
        nickname: string;
        passphrase: string;
        recoveryPhrase: string;
        createdAt: string;
        categoryTypes?: CategoryType[];
        categoryItems?: CategoryItem[];
        /** @deprecated legacy flat categories */
        categories?: string[];
        media: BackupMediaItem[];
    };
}

export class BackupService {
    private static instance: BackupService;
    private encryptionService: EncryptionService;

    private constructor() {
        this.encryptionService = EncryptionService.getInstance();
    }

    static getInstance(): BackupService {
        if (!BackupService.instance) {
            BackupService.instance = new BackupService();
        }
        return BackupService.instance;
    }

    private getBackupsDirectory(): Directory {
        const backupsDir = new Directory(Paths.document, 'backups');
        if (!backupsDir.exists) {
            backupsDir.create({ intermediates: true, idempotent: true });
        }
        return backupsDir;
    }

    private getMemoriesDirectory(): Directory {
        return getMemoriesDirectory();
    }

    private async reportProgress(
        onProgress: BackupProgressCallback | undefined,
        progress: BackupProgress
    ): Promise<void> {
        onProgress?.(progress);
        await yieldToUI();
    }

    private async reportRestoreProgress(
        onProgress: RestoreProgressCallback | undefined,
        progress: RestoreProgress
    ): Promise<void> {
        onProgress?.(progress);
        await yieldToUI();
    }

    private xorTransform(data: string, key: string): string {
        let result = '';
        for (let i = 0; i < data.length; i++) {
            result += String.fromCharCode(data.charCodeAt(i) ^ key.charCodeAt(i % key.length));
        }
        return result;
    }

    private base64ToBytes(base64: string): Uint8Array {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
        const sanitized = base64.replace(/[^A-Za-z0-9+/=]/g, '');
        const byteList: number[] = [];

        for (let i = 0; i < sanitized.length; i += 4) {
            const enc1 = chars.indexOf(sanitized[i]);
            const enc2 = chars.indexOf(sanitized[i + 1]);
            const enc3 = sanitized[i + 2] === '=' ? 64 : chars.indexOf(sanitized[i + 2]);
            const enc4 = sanitized[i + 3] === '=' ? 64 : chars.indexOf(sanitized[i + 3]);

            if (enc1 < 0 || enc2 < 0) continue;

            byteList.push((enc1 << 2) | (enc2 >> 4));
            if (enc3 !== 64) {
                byteList.push(((enc2 & 15) << 4) | (enc3 >> 2));
            }
            if (enc4 !== 64) {
                byteList.push(((enc3 & 3) << 6) | enc4);
            }
        }

        return new Uint8Array(byteList);
    }

    private bytesToBase64(bytes: Uint8Array): string {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
        let result = '';

        for (let i = 0; i < bytes.length; i += 3) {
            const byte1 = bytes[i];
            const byte2 = i + 1 < bytes.length ? bytes[i + 1] : 0;
            const byte3 = i + 2 < bytes.length ? bytes[i + 2] : 0;

            result += chars[byte1 >> 2];
            result += chars[((byte1 & 3) << 4) | (byte2 >> 4)];
            result += i + 1 < bytes.length ? chars[((byte2 & 15) << 2) | (byte3 >> 6)] : '=';
            result += i + 2 < bytes.length ? chars[byte3 & 63] : '=';
        }

        return result;
    }

    private bytesToString(bytes: Uint8Array): string {
        const CHUNK = 2048;
        let result = '';
        for (let i = 0; i < bytes.length; i += CHUNK) {
            const chunk = bytes.subarray(i, i + CHUNK);
            result += String.fromCharCode(...chunk);
        }
        return result;
    }

    private stringToBytes(str: string): Uint8Array {
        const CHUNK = 0x8000;
        const bytes: number[] = [];
        for (let i = 0; i < str.length; i += CHUNK) {
            const slice = str.slice(i, i + CHUNK);
            for (let j = 0; j < slice.length; j++) {
                bytes.push(slice.charCodeAt(j) & 0xff);
            }
        }
        return new Uint8Array(bytes);
    }

    private stringToBase64(str: string): string {
        return this.bytesToBase64(this.stringToBytes(str));
    }

    private base64ToString(base64: string): string {
        return this.bytesToString(this.base64ToBytes(base64));
    }

    private encryptData(data: string, key: string): string {
        return this.stringToBase64(this.xorTransform(data, key));
    }

    private decryptData(data: string, key: string): string {
        return this.xorTransform(this.base64ToString(data), key);
    }

    private async readMediaAsBase64(uri: string): Promise<string | undefined> {
        return readMediaFileAsBase64(uri);
    }

    private async buildBackupPayload(
        userData: UserData,
        onProgress?: BackupProgressCallback
    ): Promise<BackupData> {
        const mediaWithContent: BackupMediaItem[] = [];
        const totalSteps = userData.media.length + 2;

        for (let index = 0; index < userData.media.length; index++) {
            const item = userData.media[index];
            const backupItem: BackupMediaItem = {
                id: item.id,
                filename: item.filename,
                created_at: item.created_at,
                type: item.type,
                categoryItemIds: item.categoryItemIds,
            };

            await this.reportProgress(onProgress, {
                stage: 'reading',
                current: index + 1,
                total: totalSteps,
                message: `Reading memory ${index + 1} of ${userData.media.length}`,
            });

            if (item.uri) {
                backupItem.contentBase64 = await this.readMediaAsBase64(item.uri);
            }

            mediaWithContent.push(backupItem);
        }

        return {
            version: '2.1',
            timestamp: new Date().toISOString(),
            userData: {
                nickname: userData.nickname,
                passphrase: userData.passphrase,
                recoveryPhrase: userData.recoveryPhrase,
                createdAt: userData.createdAt,
                categoryTypes: userData.categoryTypes,
                categoryItems: userData.categoryItems,
                media: mediaWithContent,
            },
        };
    }

    async createLocalBackup(
        onProgress?: BackupProgressCallback
    ): Promise<{ success: boolean; path?: string; error?: string }> {
        try {
            const userData = await this.encryptionService.getCurrentUserData();
            if (!userData) {
                return { success: false, error: 'No user logged in' };
            }

            const totalSteps = userData.media.length + 2;
            const passphrase = userData.passphrase;

            await this.reportProgress(onProgress, {
                stage: 'reading',
                current: 0,
                total: totalSteps,
                message: 'Preparing backup...',
            });

            const backupData = await this.buildBackupPayload(userData, onProgress);

            await this.reportProgress(onProgress, {
                stage: 'encrypting',
                current: userData.media.length + 1,
                total: totalSteps,
                message: 'Encrypting your vault...',
            });

            const backupJson = JSON.stringify(backupData);
            const encryptedBackup = this.encryptData(backupJson, passphrase);

            await this.reportProgress(onProgress, {
                stage: 'writing',
                current: totalSteps,
                total: totalSteps,
                message: 'Saving backup file...',
            });

            const fileName = `MemoryVault_Backup_${new Date().toISOString().replace(/[:.]/g, '-')}.mvault`;
            const backupsDir = this.getBackupsDirectory();
            const backupFile = new File(backupsDir, fileName);

            backupFile.create({ overwrite: true });
            backupFile.write(encryptedBackup);

            if (!backupFile.exists || backupFile.size === 0) {
                return { success: false, error: 'Backup file was not written correctly' };
            }

            return { success: true, path: backupFile.uri };
        } catch (error) {
            console.error('Backup creation error:', error);
            return { success: false, error: 'Failed to create backup' };
        }
    }

    async saveBackupToUserDirectory(
        backupPath: string
    ): Promise<{ success: boolean; savedPath?: string; error?: string; cancelled?: boolean }> {
        try {
            const backupFile = new File(backupPath);
            if (!backupFile.exists) {
                return { success: false, error: 'Backup file not found' };
            }

            const directory = await Directory.pickDirectoryAsync();
            const destFile = directory.createFile(backupFile.name, 'application/octet-stream');
            destFile.write(backupFile.textSync());

            return { success: true, savedPath: destFile.uri };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            if (message.toLowerCase().includes('cancel') || message.toLowerCase().includes('abort')) {
                return { success: false, cancelled: true };
            }

            if (Platform.OS === 'ios' && (await Sharing.isAvailableAsync())) {
                try {
                    await Sharing.shareAsync(backupPath, {
                        mimeType: 'application/octet-stream',
                        dialogTitle: 'Save Backup File',
                        UTI: 'public.data',
                    });
                    return { success: true };
                } catch {
                    return { success: false, error: 'Failed to save backup' };
                }
            }

            console.error('Error saving backup to user directory:', error);
            return { success: false, error: 'Failed to save backup to selected location' };
        }
    }

    async shareBackup(
        backupPath: string,
        dialogTitle = 'Share Backup File'
    ): Promise<{ success: boolean; error?: string; cancelled?: boolean }> {
        try {
            if (!(await Sharing.isAvailableAsync())) {
                return { success: false, error: 'Sharing not available on this device' };
            }

            const backupFile = new File(backupPath);
            if (!backupFile.exists) {
                return { success: false, error: 'Backup file not found' };
            }

            await Sharing.shareAsync(backupPath, {
                mimeType: 'application/octet-stream',
                dialogTitle,
                UTI: 'public.data',
            });

            return { success: true };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            if (message.toLowerCase().includes('cancel') || message.toLowerCase().includes('dismiss')) {
                return { success: false, cancelled: true };
            }
            console.error('Error sharing backup:', error);
            return { success: false, error: 'Failed to share backup' };
        }
    }

    /** Creates a backup and opens the system share sheet so the user can save to Google Drive. */
    async backupToGoogleDrive(
        onProgress?: BackupProgressCallback
    ): Promise<{ success: boolean; error?: string; cancelled?: boolean }> {
        const localResult = await this.createLocalBackup(onProgress);
        if (!localResult.success || !localResult.path) {
            return { success: false, error: localResult.error || 'Failed to create backup' };
        }

        return this.shareBackup(localResult.path, 'Save to Google Drive');
    }

    private parseBackupData(decryptedJson: string, passphrase: string): BackupData | null {
        try {
            const parsed = JSON.parse(decryptedJson);

            if (parsed.userData) {
                return parsed as BackupData;
            }

            if (parsed.version === '1.0') {
                return this.parseLegacyBackup(decryptedJson, passphrase);
            }

            return null;
        } catch {
            return null;
        }
    }

    private isValidDecryptedBackup(data: BackupData, passphrase: string): boolean {
        if (!data.userData?.nickname || !data.userData?.passphrase) {
            return false;
        }
        if (data.userData.passphrase !== passphrase) {
            return false;
        }
        if (data.version !== '2.1' && data.version !== '2.0' && data.version !== '1.0') {
            return false;
        }
        return true;
    }

    private async restoreMediaFiles(
        mediaItems: BackupMediaItem[],
        onProgress?: RestoreProgressCallback
    ): Promise<UserData['media']> {
        const memoriesDir = this.getMemoriesDirectory();
        const restoredMedia: UserData['media'] = [];
        const total = mediaItems.length;

        for (let index = 0; index < mediaItems.length; index++) {
            const item = mediaItems[index];
            let uri: string | undefined;

            await this.reportRestoreProgress(onProgress, {
                stage: 'restoring_media',
                current: index + 1,
                total,
                message: `Restoring memory ${index + 1} of ${total}`,
            });

            if (item.contentBase64) {
                const safeName = `${item.id}_${item.filename}`;
                const mediaFile = new File(memoriesDir, safeName);
                mediaFile.create({ overwrite: true });
                mediaFile.write(item.contentBase64, { encoding: 'base64' });
                uri = mediaFile.uri;
            }

            restoredMedia.push({
                id: item.id,
                filename: item.filename,
                uri,
                created_at: item.created_at,
                type: item.type,
                categoryItemIds: item.categoryItemIds ?? [],
            });

            await yieldToUI();
        }

        return restoredMedia;
    }

    private parseLegacyBackup(decryptedJson: string, passphrase: string): BackupData | null {
        try {
            const legacy = JSON.parse(decryptedJson);
            if (legacy.version !== '1.0') {
                return null;
            }

            const currentUserData = {
                nickname: legacy.nickname,
                passphrase,
                recoveryPhrase: '',
                createdAt: legacy.timestamp || new Date().toISOString(),
                categories: legacy.categories || [],
                categoryTypes: [],
                categoryItems: [],
                media: (legacy.media || []).map((item: BackupMediaItem) => ({
                    id: item.id,
                    filename: item.filename,
                    created_at: item.created_at,
                    type: item.type,
                    contentBase64: item.contentBase64,
                    categoryItemIds: item.categoryItemIds ?? [],
                })),
            };

            return {
                version: '1.0',
                timestamp: legacy.timestamp,
                userData: currentUserData,
            };
        } catch {
            return null;
        }
    }

    async restoreFromBackup(
        fileUri: string,
        passphrase: string,
        onProgress?: RestoreProgressCallback
    ): Promise<{ success: boolean; message?: string; error?: string }> {
        try {
            const backupFile = new File(fileUri);
            if (!backupFile.exists) {
                return { success: false, error: 'Backup file not found' };
            }

            await this.reportRestoreProgress(onProgress, {
                stage: 'decrypting',
                current: 0,
                total: 3,
                message: 'Reading backup file...',
            });

            const encryptedData = backupFile.textSync();

            await this.reportRestoreProgress(onProgress, {
                stage: 'decrypting',
                current: 1,
                total: 3,
                message: 'Decrypting backup...',
            });

            let decryptedJson: string;
            try {
                decryptedJson = this.decryptData(encryptedData, passphrase);
            } catch {
                return { success: false, error: 'Incorrect passphrase' };
            }

            const backupData = this.parseBackupData(decryptedJson, passphrase);
            if (!backupData) {
                return { success: false, error: 'Incorrect passphrase or invalid backup file' };
            }

            if (!this.isValidDecryptedBackup(backupData, passphrase)) {
                return { success: false, error: 'Incorrect passphrase' };
            }

            await this.reportRestoreProgress(onProgress, {
                stage: 'decrypting',
                current: 2,
                total: 3,
                message: 'Backup decrypted successfully',
            });

            const mediaCount = backupData.userData.media.length;
            const restoredMedia = await this.restoreMediaFiles(
                backupData.userData.media,
                onProgress
            );

            await this.reportRestoreProgress(onProgress, {
                stage: 'finalizing',
                current: 1,
                total: 1,
                message: 'Saving restored vault...',
            });

            const restoredUserData = normalizeUserData({
                nickname: backupData.userData.nickname,
                passphrase: backupData.userData.passphrase,
                recoveryPhrase: backupData.userData.recoveryPhrase,
                createdAt: backupData.userData.createdAt,
                categoryTypes: backupData.userData.categoryTypes,
                categoryItems: backupData.userData.categoryItems,
                categories: backupData.userData.categories,
                media: restoredMedia,
            });

            await this.encryptionService.restoreFullBackup(restoredUserData);

            const typeCount = restoredUserData.categoryTypes.length;
            const itemCount = restoredUserData.categoryItems.length;

            return {
                success: true,
                message: `Restored ${mediaCount} memories, ${typeCount} category types, and ${itemCount} items for ${restoredUserData.nickname}`,
            };
        } catch (error) {
            console.error('Restore error:', error);
            if (error instanceof RangeError) {
                return { success: false, error: 'Backup file is too large to restore on this device' };
            }
            return { success: false, error: 'Failed to restore backup. Invalid file or passphrase.' };
        }
    }

    async listLocalBackups(): Promise<string[]> {
        try {
            const backupsDir = this.getBackupsDirectory();
            if (!backupsDir.exists) {
                return [];
            }
            return backupsDir
                .list()
                .filter((entry) => entry instanceof File && entry.name.endsWith('.mvault'))
                .map((entry) => entry.uri);
        } catch {
            return [];
        }
    }
}
