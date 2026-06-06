import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
    ALL_USERS: 'all_users',
    CURRENT_USER: 'current_user',
};

interface UserData {
    nickname: string;
    passphrase: string;
    recoveryPhrase: string;
    createdAt: string;
    categories: string[];
    media: any[];
}

export class EncryptionService {
    private static instance: EncryptionService;
    private currentUser: string | null = null;

    static getInstance(): EncryptionService {
        if (!EncryptionService.instance) {
            EncryptionService.instance = new EncryptionService();
        }
        return EncryptionService.instance;
    }

    // Get all users
    private async getAllUsers(): Promise<Record<string, UserData>> {
        const usersJson = await AsyncStorage.getItem(STORAGE_KEYS.ALL_USERS);
        return usersJson ? JSON.parse(usersJson) : {};
    }

    // Save all users
    private async saveAllUsers(users: Record<string, UserData>): Promise<void> {
        await AsyncStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(users));
    }

    // Check if nickname exists
    async isNicknameExists(nickname: string): Promise<boolean> {
        const users = await this.getAllUsers();
        return users.hasOwnProperty(nickname.toLowerCase());
    }

    // Create new account
    async createAccount(nickname: string, passphrase: string): Promise<{ success: boolean; message: string }> {
        try {
            // Check if nickname already exists
            const exists = await this.isNicknameExists(nickname);
            if (exists) {
                return { success: false, message: 'Nickname already exists' };
            }

            // Generate recovery phrase
            const recoveryPhrase = this.generateRecoveryPhrase();

            // Create user data
            const userData: UserData = {
                nickname: nickname,
                passphrase: passphrase,
                recoveryPhrase: recoveryPhrase,
                createdAt: new Date().toISOString(),
                categories: [],
                media: [],
            };

            // Save user
            const users = await this.getAllUsers();
            users[nickname.toLowerCase()] = userData;
            await this.saveAllUsers(users);

            // Set as current user
            await this.setCurrentUser(nickname);

            return { success: true, message: recoveryPhrase };
        } catch (error) {
            console.error('Create account error:', error);
            return { success: false, message: 'Failed to create account' };
        }
    }

    // Restore account using recovery phrase
    async restoreAccount(nickname: string, recoveryPhrase: string, newPassphrase: string): Promise<{ success: boolean; message: string }> {
        try {
            const users = await this.getAllUsers();
            const userKey = nickname.toLowerCase();

            // Check if account exists
            if (!users[userKey]) {
                return { success: false, message: 'Account not found with this nickname' };
            }

            // Verify recovery phrase
            if (users[userKey].recoveryPhrase !== recoveryPhrase.trim()) {
                return { success: false, message: 'Invalid recovery phrase' };
            }

            // Update passphrase
            users[userKey].passphrase = newPassphrase;
            await this.saveAllUsers(users);

            // Set as current user
            await this.setCurrentUser(nickname);

            return { success: true, message: 'Account restored successfully' };
        } catch (error) {
            console.error('Restore account error:', error);
            return { success: false, message: 'Failed to restore account' };
        }
    }

    // Login with nickname and passphrase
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

            // Set as current user
            await this.setCurrentUser(nickname);

            return { success: true, message: 'Login successful' };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Login failed' };
        }
    }

    // Set current user
    async setCurrentUser(nickname: string): Promise<void> {
        this.currentUser = nickname;
        await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, nickname);
    }

    // Get current user
    async getCurrentUser(): Promise<string | null> {
        if (this.currentUser) {
            return this.currentUser;
        }
        this.currentUser = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        return this.currentUser;
    }

    // Get current user data
    async getCurrentUserData(): Promise<UserData | null> {
        const currentUser = await this.getCurrentUser();
        if (!currentUser) return null;

        const users = await this.getAllUsers();
        return users[currentUser.toLowerCase()] || null;
    }

    // Update current user data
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

    // Get user nickname
    async getNickname(): Promise<string | null> {
        const userData = await this.getCurrentUserData();
        return userData?.nickname || null;
    }

    // Save category
    async saveCategory(category: string): Promise<void> {
        const userData = await this.getCurrentUserData();
        if (userData) {
            if (!userData.categories.includes(category)) {
                userData.categories.push(category);
                await this.updateCurrentUserData({ categories: userData.categories });
            }
        }
    }

    // Get all categories
    async getCategories(): Promise<string[]> {
        const userData = await this.getCurrentUserData();
        return userData?.categories || [];
    }

    // Save media
    async saveMedia(mediaItem: any): Promise<void> {
        const userData = await this.getCurrentUserData();
        if (userData) {
            userData.media.push(mediaItem);
            await this.updateCurrentUserData({ media: userData.media });
        }
    }

    // Get all media
    async getMedia(): Promise<any[]> {
        const userData = await this.getCurrentUserData();
        return userData?.media || [];
    }

    // Logout
    async logout(): Promise<void> {
        this.currentUser = null;
        await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }

    // Generate recovery phrase
    private generateRecoveryPhrase(): string {
        const wordlist = [
            'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
            'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
            'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
            'adapt', 'add', 'addict', 'address', 'adjust', 'admit', 'adult', 'advance',
            'afford', 'afraid', 'again', 'age', 'agent', 'agree', 'ahead', 'aim',
            'air', 'airport', 'aisle', 'alarm', 'album', 'alcohol', 'alert', 'alien'
        ];

        const words: string[] = [];
        for (let i = 0; i < 12; i++) {
            words.push(wordlist[Math.floor(Math.random() * wordlist.length)]);
        }
        return words.join(' ');
    }

    // Get recovery phrase
    async getRecoveryPhrase(): Promise<string | null> {
        const userData = await this.getCurrentUserData();
        return userData?.recoveryPhrase || null;
    }

    // Clear all data (for testing)
    async clearAllData(): Promise<void> {
        await AsyncStorage.clear();
        this.currentUser = null;
    }

    // Get all accounts (for debugging)
    async getAllAccounts(): Promise<string[]> {
        const users = await this.getAllUsers();
        return Object.keys(users);
    }

    // Add these methods to the EncryptionService class

    // Get local backup
    async getLocalBackup(): Promise<any> {
        const users = await this.getAllUsers();
        const currentUser = await this.getCurrentUser();
        if (currentUser && users[currentUser.toLowerCase()]) {
            return users[currentUser.toLowerCase()];
        }
        return null;
    }

    // Restore from local backup
    async restoreFromLocalBackup(backupData: any): Promise<void> {
        const users = await this.getAllUsers();
        const currentUser = await this.getCurrentUser();
        if (currentUser && users[currentUser.toLowerCase()]) {
            users[currentUser.toLowerCase()] = backupData;
            await this.saveAllUsers(users);
        }
    }
}