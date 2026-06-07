import { File, Directory, Paths } from 'expo-file-system';

export function getMemoriesDirectory(): Directory {
    const memoriesDir = new Directory(Paths.document, 'memories');
    if (!memoriesDir.exists) {
        memoriesDir.create({ intermediates: true, idempotent: true });
    }
    return memoriesDir;
}

export async function persistMediaFromUri(
    sourceUri: string,
    id: string,
    filename: string
): Promise<string> {
    const memoriesDir = getMemoriesDirectory();
    const safeName = `${id}_${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const destFile = new File(memoriesDir, safeName);
    const sourceFile = new File(sourceUri);

    if (destFile.exists) {
        destFile.delete();
    }

    destFile.create({ overwrite: true });

    try {
        sourceFile.copy(destFile);
    } catch {
        const base64 = sourceFile.base64Sync();
        destFile.write(base64, { encoding: 'base64' });
    }

    if (!destFile.exists || destFile.size === 0) {
        throw new Error(`Failed to persist media file: ${filename}`);
    }

    return destFile.uri;
}

export function readMediaFileAsBase64(uri: string): string | undefined {
    try {
        const mediaFile = new File(uri);
        if (!mediaFile.exists || mediaFile.size === 0) {
            return undefined;
        }
        return mediaFile.base64Sync();
    } catch (error) {
        console.error('Failed to read media file:', uri, error);
        return undefined;
    }
}
