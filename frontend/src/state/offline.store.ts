import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type OfflineActionType =
    | 'CREATE_NOTE'
    | 'UPDATE_NOTE'
    | 'DELETE_NOTE'
    | 'CREATE_GROUP'
    | 'UPDATE_GROUP'
    | 'DELETE_GROUP'
    | 'CREATE_EVENT'
    | 'UPDATE_EVENT'
    | 'DELETE_EVENT'
    | 'CREATE_REMINDER'
    | 'UPDATE_REMINDER'
    | 'DELETE_REMINDER';

export interface OfflineAction {
    id: string;
    type: OfflineActionType;
    payload: any;
    timestamp: number;
    retryCount?: number;
    lastRetryTime?: number;
    error?: string;
}

interface OfflineState {
    isOnline: boolean;
    actionQueue: OfflineAction[];
    lastSyncTime: number;
    pendingCount: number;

    setOnlineStatus: (status: boolean) => void;
    addToQueue: (action: Omit<OfflineAction, 'id' | 'timestamp' | 'retryCount'>) => void;
    removeFromQueue: (id: string) => void;
    updateQueuePayload: (tempId: string, realId: string) => void;
    updateActionRetry: (id: string, error?: string) => void;

    // Persistent Map for Temp -> Real IDs (Safety net for orphans)
    idMapping: Record<string, string>;
    addIdMapping: (tempId: string, realId: string) => void;

    clearQueue: () => void;
    updateSyncTime: () => void;
}

export const useOfflineStore = create<OfflineState>()(
    persist(
        (set, get) => ({
            isOnline: true,
            actionQueue: [],
            idMapping: {},
            lastSyncTime: 0,
            pendingCount: 0,

            setOnlineStatus: (status) => set({ isOnline: status }),

            idMapping: {},

            addIdMapping: (tempId, realId) => set((state) => ({
                idMapping: { ...state.idMapping, [tempId]: realId }
            })),

            addToQueue: (action) => set((state) => ({
                actionQueue: [...state.actionQueue, {
                    ...action,
                    id: `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    timestamp: Date.now(),
                    retryCount: 0,
                }],
                pendingCount: state.actionQueue.length + 1,
            })),

            removeFromQueue: (id) => set((state) => ({
                actionQueue: state.actionQueue.filter(a => a.id !== id),
                pendingCount: Math.max(0, state.actionQueue.length - 1),
            })),

            updateActionRetry: (id, error) => set((state) => ({
                actionQueue: state.actionQueue.map(action => {
                    if (action.id === id) {
                        return {
                            ...action,
                            retryCount: (action.retryCount || 0) + 1,
                            lastRetryTime: Date.now(),
                            error,
                        };
                    }
                    return action;
                }),
            })),

            updateQueuePayload: (tempId, realId) => set((state) => ({
                actionQueue: state.actionQueue.map(action => {
                    // Deep clone payload to avoid mutations
                    const newPayload = JSON.parse(JSON.stringify(action.payload));
                    let wasModified = false;

                    // 1. Replace top-level 'id' property (used in UPDATE/DELETE)
                    if (newPayload.id === tempId) {
                        console.log(`[OfflineStore] Fixing ID for action ${action.type}: ${tempId} -> ${realId}`);
                        newPayload.id = realId;
                        wasModified = true;
                    }

                    // 2. Helper to recursively replace tempId in body data (like group reference)
                    const replaceInObj = (obj: any) => {
                        for (const key in obj) {
                            if (obj[key] === tempId) {
                                console.log(`[OfflineStore] Fixing ref in ${action.type} (key: ${key}): ${tempId} -> ${realId}`);
                                obj[key] = realId;
                                wasModified = true;
                            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                                replaceInObj(obj[key]);
                            }
                        }
                    };

                    replaceInObj(newPayload);

                    if (wasModified) {
                        console.log(`[OfflineStore] Payload updated for ${action.type}`);
                    }

                    return { ...action, payload: newPayload };
                })
            })),

            clearQueue: () => set({ actionQueue: [], pendingCount: 0 }),

            updateSyncTime: () => set({ lastSyncTime: Date.now() }),
        }),
        {
            name: 'offline-storage',
            storage: createJSONStorage(() => AsyncStorage)
        }
    )
);

