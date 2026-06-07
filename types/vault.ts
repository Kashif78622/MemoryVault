export interface CategoryType {
    id: string;
    name: string;
    created_at: string;
}

export interface CategoryItem {
    id: string;
    typeId: string;
    name: string;
    created_at: string;
}

export interface MediaItem {
    id: string;
    filename: string;
    uri?: string;
    created_at: string;
    type: 'image' | 'video';
    categoryItemIds?: string[];
}

export interface UserData {
    nickname: string;
    passphrase: string;
    recoveryPhrase: string;
    createdAt: string;
    categoryTypes: CategoryType[];
    categoryItems: CategoryItem[];
    media: MediaItem[];
}

export interface MediaItemWithThumbnail extends MediaItem {
    thumbnail?: string;
}

export function generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/** Migrate legacy UserData (categories: string[]) to structured categories. */
export function normalizeUserData(raw: Record<string, unknown>): UserData {
    const user = raw as Partial<UserData> & { categories?: string[] };

    const categoryTypes: CategoryType[] = user.categoryTypes ?? [];
    const categoryItems: CategoryItem[] = user.categoryItems ?? [];

    if (!user.categoryTypes && Array.isArray(user.categories)) {
        for (const name of user.categories) {
            if (typeof name === 'string' && name.trim()) {
                categoryTypes.push({
                    id: generateId(),
                    name: name.trim(),
                    created_at: new Date().toISOString(),
                });
            }
        }
    }

    const media = (user.media ?? []).map((item) => ({
        ...item,
        categoryItemIds: item.categoryItemIds ?? [],
    }));

    return {
        nickname: user.nickname ?? '',
        passphrase: user.passphrase ?? '',
        recoveryPhrase: user.recoveryPhrase ?? '',
        createdAt: user.createdAt ?? new Date().toISOString(),
        categoryTypes,
        categoryItems,
        media,
    };
}
