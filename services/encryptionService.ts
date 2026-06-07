import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    UserData,
    MediaItem,
    CategoryType,
    CategoryItem,
    generateId,
    normalizeUserData,
} from '../types/vault';

const STORAGE_KEYS = {
    ALL_USERS: 'all_users',
    CURRENT_USER: 'current_user',
};

export type { UserData, MediaItem, CategoryType, CategoryItem };

export class EncryptionService {
    private static instance: EncryptionService;
    private currentUser: string | null = null;

    static getInstance(): EncryptionService {
        if (!EncryptionService.instance) {
            EncryptionService.instance = new EncryptionService();
        }
        return EncryptionService.instance;
    }

    async getAllUsers(): Promise<Record<string, UserData>> {
        const usersJson = await AsyncStorage.getItem(STORAGE_KEYS.ALL_USERS);
        if (!usersJson) return {};

        const raw = JSON.parse(usersJson) as Record<string, Record<string, unknown>>;
        const normalized: Record<string, UserData> = {};
        for (const [key, user] of Object.entries(raw)) {
            normalized[key] = normalizeUserData(user);
        }
        return normalized;
    }

    private async saveAllUsers(users: Record<string, UserData>): Promise<void> {
        await AsyncStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(users));
    }

    async isNicknameExists(nickname: string): Promise<boolean> {
        const users = await this.getAllUsers();
        return users.hasOwnProperty(nickname.toLowerCase());
    }

    async createAccount(nickname: string, passphrase: string): Promise<{ success: boolean; message: string }> {
        try {
            const exists = await this.isNicknameExists(nickname);
            if (exists) {
                return { success: false, message: 'Nickname already exists' };
            }

            const recoveryPhrase = this.generateRecoveryPhrase();

            const userData: UserData = {
                nickname,
                passphrase,
                recoveryPhrase,
                createdAt: new Date().toISOString(),
                categoryTypes: [],
                categoryItems: [],
                media: [],
            };

            const users = await this.getAllUsers();
            users[nickname.toLowerCase()] = userData;
            await this.saveAllUsers(users);
            await this.setCurrentUser(nickname);

            return { success: true, message: recoveryPhrase };
        } catch (error) {
            console.error('Create account error:', error);
            return { success: false, message: 'Failed to create account' };
        }
    }

    async restoreAccount(nickname: string, recoveryPhrase: string, newPassphrase: string): Promise<{ success: boolean; message: string }> {
        try {
            const users = await this.getAllUsers();
            const userKey = nickname.toLowerCase();

            if (!users[userKey]) {
                return { success: false, message: 'Account not found with this nickname' };
            }

            if (users[userKey].recoveryPhrase !== recoveryPhrase.trim()) {
                return { success: false, message: 'Invalid recovery phrase' };
            }

            users[userKey].passphrase = newPassphrase;
            await this.saveAllUsers(users);
            await this.setCurrentUser(nickname);

            return { success: true, message: 'Account restored successfully' };
        } catch (error) {
            console.error('Restore account error:', error);
            return { success: false, message: 'Failed to restore account' };
        }
    }

    async login(nickname: string, passphrase: string): Promise<{ success: boolean; message: string }> {
        try {
            const users = await this.getAllUsers();
            const userKey = nickname.toLowerCase();

            if (!users[userKey]) {
                return { success: false, message: 'Account not found' };
            }

            if (users[userKey].passphrase !== passphrase) {
                return { success: false, message: 'Invalid passphrase' };
            }

            await this.setCurrentUser(nickname);
            return { success: true, message: 'Login successful' };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Login failed' };
        }
    }

    async setCurrentUser(nickname: string): Promise<void> {
        this.currentUser = nickname;
        await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, nickname);
    }

    async getCurrentUser(): Promise<string | null> {
        if (this.currentUser) {
            return this.currentUser;
        }
        this.currentUser = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        return this.currentUser;
    }

    async getCurrentUserData(): Promise<UserData | null> {
        const currentUser = await this.getCurrentUser();
        if (!currentUser) return null;

        const users = await this.getAllUsers();
        return users[currentUser.toLowerCase()] || null;
    }

    async updateCurrentUserData(data: Partial<UserData>): Promise<void> {
        const currentUser = await this.getCurrentUser();
        if (!currentUser) return;

        const users = await this.getAllUsers();
        const userKey = currentUser.toLowerCase();

        if (users[userKey]) {
            users[userKey] = { ...users[userKey], ...data };
            await this.saveAllUsers(users);
        }
    }

    async getNickname(): Promise<string | null> {
        const userData = await this.getCurrentUserData();
        return userData?.nickname || null;
    }

    // --- Category types ---

    async getCategoryTypes(): Promise<CategoryType[]> {
        const userData = await this.getCurrentUserData();
        return userData?.categoryTypes ?? [];
    }

    async addCategoryType(name: string): Promise<CategoryType | null> {
        const trimmed = name.trim();
        if (!trimmed) return null;

        const userData = await this.getCurrentUserData();
        if (!userData) return null;

        const exists = userData.categoryTypes.some(
            (t) => t.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (exists) return null;

        const newType: CategoryType = {
            id: generateId(),
            name: trimmed,
            created_at: new Date().toISOString(),
        };

        await this.updateCurrentUserData({
            categoryTypes: [...userData.categoryTypes, newType],
        });
        return newType;
    }

    async deleteCategoryType(typeId: string): Promise<void> {
        const userData = await this.getCurrentUserData();
        if (!userData) return;

        const removedItemIds = new Set(
            userData.categoryItems.filter((i) => i.typeId === typeId).map((i) => i.id)
        );

        await this.updateCurrentUserData({
            categoryTypes: userData.categoryTypes.filter((t) => t.id !== typeId),
            categoryItems: userData.categoryItems.filter((i) => i.typeId !== typeId),
            media: userData.media.map((m) => ({
                ...m,
                categoryItemIds: (m.categoryItemIds ?? []).filter((id) => !removedItemIds.has(id)),
            })),
        });
    }

    // --- Category items ---

    async getCategoryItems(typeId?: string): Promise<CategoryItem[]> {
        const userData = await this.getCurrentUserData();
        if (!userData) return [];
        if (typeId) {
            return userData.categoryItems.filter((i) => i.typeId === typeId);
        }
        return userData.categoryItems;
    }

    async addCategoryItem(typeId: string, name: string): Promise<CategoryItem | null> {
        const trimmed = name.trim();
        if (!trimmed) return null;

        const userData = await this.getCurrentUserData();
        if (!userData) return null;

        const typeExists = userData.categoryTypes.some((t) => t.id === typeId);
        if (!typeExists) return null;

        const exists = userData.categoryItems.some(
            (i) => i.typeId === typeId && i.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (exists) return null;

        const newItem: CategoryItem = {
            id: generateId(),
            typeId,
            name: trimmed,
            created_at: new Date().toISOString(),
        };

        await this.updateCurrentUserData({
            categoryItems: [...userData.categoryItems, newItem],
        });
        return newItem;
    }

    async deleteCategoryItem(itemId: string): Promise<void> {
        const userData = await this.getCurrentUserData();
        if (!userData) return;

        await this.updateCurrentUserData({
            categoryItems: userData.categoryItems.filter((i) => i.id !== itemId),
            media: userData.media.map((m) => ({
                ...m,
                categoryItemIds: (m.categoryItemIds ?? []).filter((id) => id !== itemId),
            })),
        });
    }

    // --- Media ---

    async saveMedia(mediaItem: MediaItem): Promise<void> {
        const userData = await this.getCurrentUserData();
        if (userData) {
            userData.media.push({
                ...mediaItem,
                categoryItemIds: mediaItem.categoryItemIds ?? [],
            });
            await this.updateCurrentUserData({ media: userData.media });
        }
    }

    async getMedia(): Promise<MediaItem[]> {
        const userData = await this.getCurrentUserData();
        return userData?.media ?? [];
    }

    async updateMedia(mediaList: MediaItem[]): Promise<void> {
        await this.updateCurrentUserData({ media: mediaList });
    }

    async updateMediaItem(mediaId: string, updates: Partial<MediaItem>): Promise<void> {
        const userData = await this.getCurrentUserData();
        if (!userData) return;

        const media = userData.media.map((m) =>
            m.id === mediaId ? { ...m, ...updates } : m
        );
        await this.updateCurrentUserData({ media });
    }

    async assignMediaCategories(mediaId: string, categoryItemIds: string[]): Promise<void> {
        await this.updateMediaItem(mediaId, { categoryItemIds });
    }

    async logout(): Promise<void> {
        this.currentUser = null;
        await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }

    async getLocalBackup(): Promise<UserData | null> {
        const users = await this.getAllUsers();
        const currentUser = await this.getCurrentUser();
        if (currentUser && users[currentUser.toLowerCase()]) {
            return users[currentUser.toLowerCase()];
        }
        return null;
    }

    async restoreFromLocalBackup(backupData: UserData): Promise<void> {
        await this.restoreFullBackup(backupData);
    }

    async restoreFullBackup(userData: UserData): Promise<void> {
        const normalized = normalizeUserData(userData as unknown as Record<string, unknown>);
        const users = await this.getAllUsers();
        users[normalized.nickname.toLowerCase()] = normalized;
        await this.saveAllUsers(users);
        await this.setCurrentUser(normalized.nickname);
    }

    private generateRecoveryPhrase(): string {
        const wordlist = [
            'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
            'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
            'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
            'adapt', 'add', 'addict', 'address', 'adjust', 'admit', 'adult', 'advance',
            'afford', 'afraid', 'again', 'age', 'agent', 'agree', 'ahead', 'aim',
            'air', 'airport', 'aisle', 'alarm', 'album', 'alcohol', 'alert', 'alien',
        ];

        const words: string[] = [];
        for (let i = 0; i < 12; i++) {
            words.push(wordlist[Math.floor(Math.random() * wordlist.length)]);
        }
        return words.join(' ');
    }

    async getRecoveryPhrase(): Promise<string | null> {
        const userData = await this.getCurrentUserData();
        return userData?.recoveryPhrase || null;
    }

    async clearAllData(): Promise<void> {
        await AsyncStorage.clear();
        this.currentUser = null;
    }

    async getAllAccounts(): Promise<string[]> {
        const users = await this.getAllUsers();
        return Object.keys(users);
    }

    async getMasterKey(): Promise<string | null> {
        const currentUser = await this.getCurrentUser();
        if (!currentUser) return null;

        const users = await this.getAllUsers();
        const userKey = currentUser.toLowerCase();

        if (users[userKey]) {
            return users[userKey].passphrase;
        }
        return null;
    }
}
