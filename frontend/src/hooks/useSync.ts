import { useEffect, useCallback, useRef } from 'react';
import { useOfflineStore } from '../state/offline.store';
import { syncService } from '../services/sync.service';
import NetInfo from '@react-native-community/netinfo';

/**
 * useSync Hook - Manages offline/online synchronization
 * - Detects network status changes
 * - Triggers sync when coming back online
 * - Monitors sync health
 * - Provides reactive sync status
 */
export const useSync = () => {
    const { isOnline, setOnlineStatus, pendingCount } = useOfflineStore();
    const syncTimeoutRef = useRef<any>(null);
    const healthCheckRef = useRef<any>(null);

    // Initialize sync system on mount
    useEffect(() => {
        const init = async () => {
            await syncService.init();
        };
        init();
    }, []);

    // Monitor network status
    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            const isConnected = state.isConnected && state.isInternetReachable;
            
            if (isConnected && !isOnline) {
                console.log('[Sync] Network restored - starting sync');
                setOnlineStatus(true);
                
                // Trigger immediate sync
                if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
                syncTimeoutRef.current = setTimeout(() => {
                    syncService.processQueue().catch(err => {
                        console.error('[Sync] Error processing queue:', err);
                    });
                }, 1000);
            } else if (!isConnected && isOnline) {
                console.log('[Sync] Network lost - going offline');
                setOnlineStatus(false);
            }
        });

        return () => unsubscribe();
    }, [isOnline, setOnlineStatus]);

    // Health check - verify sync service is responsive
    useEffect(() => {
        const checkHealth = async () => {
            try {
                const isHealthy = await syncService.checkHealth();
                if (!isHealthy && isOnline) {
                    console.warn('[Sync] Health check failed');
                    // Could trigger automatic retry or fallback
                }
            } catch (error) {
                console.error('[Sync] Health check error:', error);
            }
        };

        if (isOnline) {
            // Run health checks every 30 seconds when online
            healthCheckRef.current = setInterval(checkHealth, 30000);
        }

        return () => {
            if (healthCheckRef.current) clearInterval(healthCheckRef.current);
        };
    }, [isOnline]);

    // Manual sync trigger
    const triggerSync = useCallback(async () => {
        try {
            console.log('[Sync] Manual sync triggered');
            await syncService.processQueue();
        } catch (error) {
            console.error('[Sync] Manual sync failed:', error);
            throw error;
        }
    }, []);

    // Get sync status
    const getSyncStatus = useCallback(() => {
        return {
            isOnline,
            pendingCount,
            isSyncing: false, // Replace with actual sync status check if available
        };
    }, [isOnline, pendingCount]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
            if (healthCheckRef.current) clearInterval(healthCheckRef.current);
        };
    }, []);

    return {
        isOnline,
        pendingCount,
        triggerSync,
        getSyncStatus,
    };
};

export default useSync;
