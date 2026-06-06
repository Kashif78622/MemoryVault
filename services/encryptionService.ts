import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = 'user_exists';
const USER_PASSPHRASE = 'user_passphrase';
const USER_NICKNAME = 'user_nickname';
const USER_MNEMONIC = 'user_mnemonic';

export class EncryptionService {
    private static instance: EncryptionService;

    static getInstance(): EncryptionService {
        if (!EncryptionService.instance) {
            EncryptionService.instance = new EncryptionService();
        }
        return EncryptionService.instance;
    }

    async generateRecoveryPhrase(): Promise<string> {
        const words = ['abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
            'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid'];
        const mnemonic = Array(12).fill(0).map(() => words[Math.floor(Math.random() * words.length)]).join(' ');
        await AsyncStorage.setItem(USER_MNEMONIC, mnemonic);
        return mnemonic;
    }

    async storeMasterKey(passphrase: string): Promise<void> {
        await AsyncStorage.setItem(USER_KEY, 'true');
        await AsyncStorage.setItem(USER_PASSPHRASE, passphrase);
    }

    async loadMasterKey(passphrase: string): Promise<boolean> {
        const stored = await AsyncStorage.getItem(USER_PASSPHRASE);
        return stored === passphrase;
    }

    async recoverFromMnemonic(mnemonic: string, newPassphrase: string): Promise<boolean> {
        const storedMnemonic = await AsyncStorage.getItem(USER_MNEMONIC);
        if (storedMnemonic === mnemonic.trim()) {
            await this.storeMasterKey(newPassphrase);
            return true;
        }
        return false;
    }

    async encryptFile(fileUri: string): Promise<any> {
        // Just store the URI for now
        return {
            encryptedPath: fileUri,
            encryptedDataKey: 'demo',
            iv: 'demo',
            salt: 'demo',
        };
    }

    async decryptFile(encryptedPath: string): Promise<string> {
        return encryptedPath;
    }

    async hasVault(): Promise<boolean> {
        const exists = await AsyncStorage.getItem(USER_KEY);
        return exists === 'true';
    }

    async setNickname(nickname: string): Promise<void> {
        await AsyncStorage.setItem(USER_NICKNAME, nickname);
    }

    async getNickname(): Promise<string | null> {
        return await AsyncStorage.getItem(USER_NICKNAME);
    }
}