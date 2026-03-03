import client from './api.service';
import { useDataStore } from '../state/data.store';
import { useThemeStore } from '../state/theme.store';

export const createSnapshot = () => {
    const { notes, expenses } = useDataStore.getState();
    const { theme, accentColor } = useThemeStore.getState();

    return {
        notes,
        expenses,
        settings: { theme, accentColor },
        vault: [], // Will include vault modules data here
        timestamp: Date.now(),
    };
};

export const syncToR2 = async () => {
    const snapshot = createSnapshot();
    try {
        const response = await client.post('/backups/upload', {
            snapshot,
            version: '1', // Increment this in a real app
        });
        return response.data;
    } catch (error) {
        console.error('R2 Sync failed:', error);
        throw error;
    }
};

export const syncToGoogleDrive = async () => {
    const snapshot = createSnapshot();
    // Placeholder for Google Drive encryption + upload
    // AES-256 would be applied here to the JSON stringified snapshot
    console.log('Encrypting and uploading to Google Drive...');
};
