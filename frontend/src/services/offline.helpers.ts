import { useOfflineStore } from '../state/offline.store';
import { useNotesStore } from '../modules/notes/state/notes.store';
import { useTimelineStore } from '../modules/timeline/store';
import { syncService } from './sync.service';

/**
 * Integration Helper: Shows how to add offline-first support to any feature
 */

// ============= NOTES MODULE =============

export const useOfflineNotes = () => {
    const isOnline = useOfflineStore((state) => state.isOnline);
    const pendingCount = useOfflineStore((state) => state.pendingCount);
    const addToQueue = useOfflineStore((state) => state.addToQueue);

    const createNote = async (data: any) => {
        try {
            const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            // 1. Optimistic update (adds to local store immediately)
            const tempNote = { ...data, _id: tempId };
            useNotesStore.getState().setNotes([
                ...useNotesStore.getState().notes,
                tempNote,
            ]);

            // 2. Queue for sync
            addToQueue({
                type: 'CREATE_NOTE',
                payload: { ...data, _id: tempId },
            });

            // 3. If online, sync immediately
            if (isOnline) {
                await syncService.processQueue();
            }

            return tempId;
        } catch (error) {
            console.error('[Notes] Create failed:', error);
            throw error;
        }
    };

    const updateNote = async (id: string, updates: any) => {
        try {
            // 1. Optimistic update
            const notes = useNotesStore.getState().notes;
            useNotesStore.getState().setNotes(
                notes.map(n => n._id === id ? { ...n, ...updates } : n)
            );

            // 2. Queue for sync
            addToQueue({
                type: 'UPDATE_NOTE',
                payload: { id, ...updates },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }
        } catch (error) {
            console.error('[Notes] Update failed:', error);
            throw error;
        }
    };

    const deleteNote = async (id: string) => {
        try {
            // 1. Optimistic delete
            const notes = useNotesStore.getState().notes;
            useNotesStore.getState().setNotes(
                notes.filter(n => n._id !== id)
            );

            // 2. Queue for sync
            addToQueue({
                type: 'DELETE_NOTE',
                payload: { id },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }
        } catch (error) {
            console.error('[Notes] Delete failed:', error);
            throw error;
        }
    };

    return {
        createNote,
        updateNote,
        deleteNote,
        isOnline,
        pendingCount,
    };
};

// ============= GROUPS MODULE =============

export const useOfflineGroups = () => {
    const isOnline = useOfflineStore((state) => state.isOnline);
    const addToQueue = useOfflineStore((state) => state.addToQueue);

    const createGroup = async (data: any) => {
        try {
            const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            // 1. Optimistic update
            const tempGroup = { ...data, _id: tempId };
            useNotesStore.getState().setGroups([
                ...useNotesStore.getState().groups,
                tempGroup,
            ]);

            // 2. Queue for sync
            addToQueue({
                type: 'CREATE_GROUP',
                payload: { ...data, _id: tempId },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }

            return tempId;
        } catch (error) {
            console.error('[Groups] Create failed:', error);
            throw error;
        }
    };

    const updateGroup = async (id: string, updates: any) => {
        try {
            // 1. Optimistic update
            const groups = useNotesStore.getState().groups;
            useNotesStore.getState().setGroups(
                groups.map(g => g._id === id ? { ...g, ...updates } : g)
            );

            // 2. Queue for sync
            addToQueue({
                type: 'UPDATE_GROUP',
                payload: { id, ...updates },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }
        } catch (error) {
            console.error('[Groups] Update failed:', error);
            throw error;
        }
    };

    const deleteGroup = async (id: string) => {
        try {
            // 1. Optimistic delete
            const groups = useNotesStore.getState().groups;
            useNotesStore.getState().setGroups(
                groups.filter(g => g._id !== id)
            );

            // 2. Queue for sync
            addToQueue({
                type: 'DELETE_GROUP',
                payload: { id },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }
        } catch (error) {
            console.error('[Groups] Delete failed:', error);
            throw error;
        }
    };

    return {
        createGroup,
        updateGroup,
        deleteGroup,
        isOnline,
    };
};

// ============= TIMELINE MODULE =============

export const useOfflineTimeline = () => {
    const isOnline = useOfflineStore((state) => state.isOnline);
    const addToQueue = useOfflineStore((state) => state.addToQueue);

    const addEvent = async (data: any) => {
        try {
            const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            const now = new Date();
            const dateObj = data.date ? new Date(data.date) : now;
            const dayString = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD
            
            // Transform to TimelineEvent format
            const tempEvent = {
                eventId: tempId,
                type: 'note' as const,
                title: data.title || 'Untitled Event',
                description: data.description,
                timestamp: dateObj.getTime(),
                day: dayString,
                sourceModule: 'Timeline',
                metadata: {
                    category: data.category || 'personal',
                    tags: data.tags || [],
                    value: data.notes,
                },
                importance: 'medium' as const,
                isHighlighted: false,
                isEncrypted: false,
                linkedId: tempId,
                reminderIds: [],
                createdAt: now.toISOString(),
                updatedAt: now.toISOString(),
            };
            
            // 1. Optimistic update
            const events = useTimelineStore.getState().events;
            useTimelineStore.getState().setEvents([...events, tempEvent]);

            // 2. Queue for sync
            addToQueue({
                type: 'CREATE_EVENT',
                payload: { ...data, eventId: tempId },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }

            return tempId;
        } catch (error) {
            console.error('[Timeline] Add event failed:', error);
            throw error;
        }
    };

    const updateEvent = async (id: string, updates: any) => {
        try {
            // 1. Optimistic update
            const events = useTimelineStore.getState().events;
            useTimelineStore.getState().setEvents(
                events.map(e => e.eventId === id ? { ...e, ...updates } : e)
            );

            // 2. Queue for sync
            addToQueue({
                type: 'UPDATE_EVENT',
                payload: { id, ...updates },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }
        } catch (error) {
            console.error('[Timeline] Update event failed:', error);
            throw error;
        }
    };

    const deleteEvent = async (id: string) => {
        try {
            // 1. Optimistic delete
            const events = useTimelineStore.getState().events;
            useTimelineStore.getState().setEvents(
                events.filter(e => e.eventId !== id)
            );

            // 2. Queue for sync
            addToQueue({
                type: 'DELETE_EVENT',
                payload: { id },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }
        } catch (error) {
            console.error('[Timeline] Delete event failed:', error);
            throw error;
        }
    };

    const addReminder = async (data: any) => {
        try {
            const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            // 1. Optimistic update
            const tempReminder = { ...data, reminderId: tempId };
            const reminders = useTimelineStore.getState().reminders;
            useTimelineStore.getState().setReminders([...reminders, tempReminder]);

            // 2. Queue for sync
            addToQueue({
                type: 'CREATE_REMINDER',
                payload: { ...data, reminderId: tempId },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }

            return tempId;
        } catch (error) {
            console.error('[Timeline] Add reminder failed:', error);
            throw error;
        }
    };

    const updateReminder = async (id: string, updates: any) => {
        try {
            // 1. Optimistic update
            const reminders = useTimelineStore.getState().reminders;
            useTimelineStore.getState().setReminders(
                reminders.map(r => r.reminderId === id ? { ...r, ...updates } : r)
            );

            // 2. Queue for sync
            addToQueue({
                type: 'UPDATE_REMINDER',
                payload: { id, ...updates },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }
        } catch (error) {
            console.error('[Timeline] Update reminder failed:', error);
            throw error;
        }
    };

    const deleteReminder = async (id: string) => {
        try {
            // 1. Optimistic delete
            const reminders = useTimelineStore.getState().reminders;
            useTimelineStore.getState().setReminders(
                reminders.filter(r => r.reminderId !== id)
            );

            // 2. Queue for sync
            addToQueue({
                type: 'DELETE_REMINDER',
                payload: { id },
            });

            // 3. Sync if online
            if (isOnline) {
                await syncService.processQueue();
            }
        } catch (error) {
            console.error('[Timeline] Delete reminder failed:', error);
            throw error;
        }
    };

    return {
        addEvent,
        updateEvent,
        deleteEvent,
        addReminder,
        updateReminder,
        deleteReminder,
        isOnline,
    };
};

// ============= MANUAL SYNC CONTROL =============

export const useManualSync = () => {
    const isOnline = useOfflineStore((state) => state.isOnline);
    const pendingCount = useOfflineStore((state) => state.pendingCount);

    const checkServerHealth = async () => {
        try {
            await syncService.checkHealth(false);
            return { online: true };
        } catch (error) {
            return { online: false, error };
        }
    };

    const syncNow = async () => {
        try {
            await syncService.processQueue();
            return { success: true };
        } catch (error) {
            return { success: false, error };
        }
    };

    return {
        isOnline,
        pendingCount,
        checkServerHealth,
        syncNow,
    };
};
