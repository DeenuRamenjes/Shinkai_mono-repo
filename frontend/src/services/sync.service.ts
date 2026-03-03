import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useOfflineStore, OfflineAction } from '../state/offline.store';
import { useNotesStore } from '../modules/notes/state/notes.store';
import { useTimelineStore } from '../modules/timeline/store';
import client from './api.service';

interface SyncMetadata {
    lastSyncTime: number;
    syncVersion: number;
    deviceId: string;
}

interface ConflictResolution {
    conflictId: string;
    action: 'keep_local' | 'use_server';
    timestamp: number;
}

class SyncService {
    private checkInterval: ReturnType<typeof setInterval> | null = null;
    private isSyncing = false;
    private syncMetadata: SyncMetadata = {
        lastSyncTime: 0,
        syncVersion: 1,
        deviceId: '',
    };

    constructor() {
        this.checkHealth = this.checkHealth.bind(this);
        this.processQueue = this.processQueue.bind(this);
        this.initSyncMetadata = this.initSyncMetadata.bind(this);
    }

    async initSyncMetadata() {
        try {
            const metadata = await AsyncStorage.getItem('sync_metadata');
            if (metadata) {
                this.syncMetadata = JSON.parse(metadata);
            } else {
                this.syncMetadata = {
                    lastSyncTime: Date.now(),
                    syncVersion: 1,
                    deviceId: `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                };
                await this.saveSyncMetadata();
            }
        } catch (error) {
            console.error('[Sync] Failed to initialize metadata:', error);
        }
    }

    private async saveSyncMetadata() {
        try {
            await AsyncStorage.setItem('sync_metadata', JSON.stringify(this.syncMetadata));
        } catch (error) {
            console.error('[Sync] Failed to save metadata:', error);
        }
    }

    init() {
        this.initSyncMetadata();

        // Listen to network state
        NetInfo.addEventListener(state => {
            const isOnline = !!state.isConnected && !!state.isInternetReachable;
            useOfflineStore.getState().setOnlineStatus(isOnline);

            if (isOnline) {
                this.processQueue();
            }
        });

        // Initial check and periodic health check
        this.checkHealth(true);
        this.checkInterval = setInterval(() => this.checkHealth(true), 30000);
    }

    public async checkHealth(isBackground = false) {
        if (!isBackground) console.log('[Sync] Checking server health...');

        try {
            const response = await client.get('/health');
            if (!isBackground) console.log('[Sync] Server is reachable.');

            useOfflineStore.getState().setOnlineStatus(true);

            const { actionQueue } = useOfflineStore.getState();
            if (actionQueue.length > 0) {
                this.processQueue();
            }

            return response.data;
        } catch (error: any) {
            console.log('[Sync] Server unreachable or error:', error.message);
            useOfflineStore.getState().setOnlineStatus(false);
            throw error;
        }
    }

    async processQueue() {
        if (this.isSyncing) {
            console.log('[Sync] Already syncing, skipping...');
            return;
        }
        this.isSyncing = true;

        const { removeFromQueue, idMapping: persistentMapping } = useOfflineStore.getState();
        const localIdMapping: Record<string, string> = { ...persistentMapping };

        try {
            const queueSnapshot = [...useOfflineStore.getState().actionQueue];
            console.log(`[Sync] 🔄 Starting sync for ${queueSnapshot.length} actions.`);

            // Batch sync - send all actions at once for better performance
            if (queueSnapshot.length > 0) {
                await this.batchSync(queueSnapshot, localIdMapping);
            }

            // Sync complete for this batch, fetch fresh data
            console.log('[Sync] Fetching fresh data from server...');
            await useNotesStore.getState().fetchNotes();
            await useNotesStore.getState().fetchGroups();
            
            // Update sync metadata
            this.syncMetadata.lastSyncTime = Date.now();
            this.syncMetadata.syncVersion++;
            await this.saveSyncMetadata();

            console.log('[Sync] ✅ Sync completed successfully');
        } catch (error: any) {
            console.error('[Sync] ❌ Sync failed:', error.message);
        } finally {
            this.isSyncing = false;
        }
    }

    private async batchSync(actions: OfflineAction[], localIdMapping: Record<string, string>) {
        try {
            const syncPayload = {
                deviceId: this.syncMetadata.deviceId,
                syncVersion: this.syncMetadata.syncVersion,
                lastSyncTime: this.syncMetadata.lastSyncTime,
                actions: actions.map(action => ({
                    ...action,
                    // Replace temp IDs with real IDs if available
                    payload: this.replaceIds(action.payload, localIdMapping),
                })),
            };

            console.log(`[Sync] Sending batch sync with ${actions.length} actions...`);
            const response = await client.post('/sync/batch', syncPayload);

            const { successful, failed, conflicts } = response.data;

            // Process successful syncs
            for (const result of successful) {
                const { removeFromQueue } = useOfflineStore.getState();
                removeFromQueue(result.actionId);
                console.log(`[Sync] ✅ Synced: ${result.actionId}`);

                // Update ID mapping if there's a temp -> real ID mapping
                if (result.tempId && result.realId) {
                    useOfflineStore.getState().addIdMapping(result.tempId, result.realId);
                    localIdMapping[result.tempId] = result.realId;
                }
            }

            // Handle conflicts
            if (conflicts && conflicts.length > 0) {
                await this.handleConflicts(conflicts);
            }

            // Log failed syncs
            if (failed && failed.length > 0) {
                console.warn('[Sync] Some actions failed:', failed);
            }
        } catch (error: any) {
            const errorData = error.response?.data || error.message;
            console.error('[Sync] Batch sync failed:', errorData);
            throw error;
        }
    }

    private replaceIds(payload: any, idMapping: Record<string, string>): any {
        if (typeof payload !== 'object' || payload === null) {
            return payload;
        }

        const result = Array.isArray(payload) ? [...payload] : { ...payload };

        for (const key in result) {
            if (typeof result[key] === 'string' && result[key].startsWith('temp_')) {
                if (idMapping[result[key]]) {
                    result[key] = idMapping[result[key]];
                }
            } else if (typeof result[key] === 'object') {
                result[key] = this.replaceIds(result[key], idMapping);
            }
        }

        return result;
    }

    private async handleConflicts(conflicts: any[]) {
        console.log(`[Sync] 🔀 Handling ${conflicts.length} conflicts...`);

        for (const conflict of conflicts) {
            console.warn('[Sync] Conflict detected:', conflict);
            // By default, keep server version (last write wins)
            // Could be enhanced with user prompts for important conflicts
        }
    }

    async executeAction(action: OfflineAction, localIdMapping: Record<string, string>) {
        const { type, payload } = action;
        const replacedPayload = this.replaceIds(payload, localIdMapping);

        console.log(`[Sync] Executing ${type}...`);

        switch (type) {
            case 'CREATE_NOTE':
                return await client.post('/notes', replacedPayload);
            case 'UPDATE_NOTE':
                return await client.patch(`/notes/${replacedPayload.id}`, replacedPayload);
            case 'DELETE_NOTE':
                return await client.delete(`/notes/${replacedPayload.id}`);
            case 'CREATE_GROUP':
                return await client.post('/groups', replacedPayload);
            case 'UPDATE_GROUP':
                return await client.patch(`/groups/${replacedPayload.id}`, replacedPayload);
            case 'DELETE_GROUP':
                return await client.delete(`/groups/${replacedPayload.id}`);
            default:
                throw new Error(`Unknown action type: ${type}`);
        }
    }

    async syncTimeline() {
        console.log('[Sync] Syncing timeline events...');
        try {
            const { events, reminders } = useTimelineStore.getState();
            
            const response = await client.post('/sync/timeline', {
                deviceId: this.syncMetadata.deviceId,
                events: events.map(e => ({
                    ...e,
                    _lastModified: Date.now(),
                })),
                reminders: reminders.map(r => ({
                    ...r,
                    _lastModified: Date.now(),
                })),
            });

            // Update local state with server data
            if (response.data.events) {
                // Process events update
                console.log('[Sync] Timeline synced');
            }
        } catch (error: any) {
            console.error('[Sync] Timeline sync failed:', error.message);
        }
    }

    dispose() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
        }
    }
}

export const syncService = new SyncService();
