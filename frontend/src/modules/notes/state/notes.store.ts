import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, NoteGroup, CreateNoteDTO, CreateGroupDTO } from '../types';
import { notesService } from '../services/notes.service';
import { useOfflineStore } from '../../../state/offline.store';

interface NotesState {
    notes: Note[];
    groups: NoteGroup[];
    isLoading: boolean;
    error: string | null;

    fetchNotes: () => Promise<void>;
    fetchGroups: () => Promise<void>;

    addNote: (data: CreateNoteDTO) => Promise<void>;
    editNote: (id: string, data: Partial<CreateNoteDTO>) => Promise<void>;
    removeNote: (id: string) => Promise<void>;

    addGroup: (data: CreateGroupDTO) => Promise<void>;
    updateGroup: (id: string, data: Partial<CreateGroupDTO>) => Promise<void>;
    removeGroup: (id: string) => Promise<void>;

    getNotesByGroup: (groupId: string | null) => Note[];
    setNotes: (notes: Note[]) => void;
    setGroups: (groups: NoteGroup[]) => void;
}

export const useNotesStore = create<NotesState>()(
    persist(
        (set, get) => ({
            notes: [],
            groups: [],
            isLoading: false,
            error: null,

            fetchNotes: async () => {
                const { isOnline } = useOfflineStore.getState();
                if (!isOnline) return;

                set({ isLoading: true });
                try {
                    const notes = await notesService.getNotes();
                    set({
                        notes: (notes || []).sort((a, b) =>
                            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
                        ),
                        isLoading: false
                    });
                } catch (error: any) {
                    set({ error: error.message, isLoading: false });
                }
            },

            fetchGroups: async () => {
                const { isOnline } = useOfflineStore.getState();
                if (!isOnline) return;

                try {
                    const groups = await notesService.getGroups();
                    set({ groups: groups || [] });
                } catch (error: any) {
                    set({ error: error.message });
                }
            },

            addNote: async (data) => {
                const { isOnline, addToQueue } = useOfflineStore.getState();

                // De-duplication: If we're already handling a note with same content/title 
                // that was just added (within last 500ms), ignore.
                const recentDuplicate = get().notes.find(n =>
                    n.title === data.title &&
                    n.content === data.content &&
                    Date.now() - new Date(n.createdAt).getTime() < 500
                );
                if (recentDuplicate) return;

                // Optimistic Update
                const tempId = `temp_${Date.now()}`;
                const newNote: Note = {
                    _id: tempId,
                    clientId: tempId,
                    ...data,
                    user: 'current_user',
                    group: typeof data.group === 'string' ? data.group : null,
                    isPinned: data.isPinned || false,
                    tags: data.tags || [],
                    color: data.color || '#FFFFFF',
                    isSecret: !!data.isSecret,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                set(state => ({ notes: [newNote, ...state.notes] }));

                const isGroupTemp = typeof data.group === 'string' && data.group.startsWith('temp_g_');

                if (!isOnline || isGroupTemp) {
                    addToQueue({ type: 'CREATE_NOTE', payload: { ...data, tempId, isSecret: !!data.isSecret } });
                    return;
                }

                // Background sync: Don't await this so the editor closes immediately
                notesService.createNote({ ...data, isSecret: !!data.isSecret })
                    .then(serverNote => {
                        set(state => ({
                            notes: state.notes.map(n => n._id === tempId ? serverNote : n)
                        }));
                    })
                    .catch(error => {
                        console.log('[NotesStore] Note sync failed, adding to queue.');
                        addToQueue({ type: 'CREATE_NOTE', payload: { ...data, tempId, isSecret: !!data.isSecret } });
                    });
            },

            editNote: async (id, data) => {
                const { isOnline, addToQueue } = useOfflineStore.getState();

                // Optimistic Update
                set(state => ({
                    notes: state.notes.map(n => n._id === id ? { ...n, ...data, updatedAt: new Date().toISOString() } : n)
                }));

                // If offline, queue it
                if (!isOnline) {
                    addToQueue({ type: 'UPDATE_NOTE', payload: { id, data } });
                    return;
                }

                try {
                    await notesService.updateNote(id, data);
                    // No need to fetch, we optimistically updated. 
                    // But if it was a group note move, we might differ.
                    // For now simple update is fine.
                } catch (error: any) {
                    addToQueue({ type: 'UPDATE_NOTE', payload: { id, data } });
                }
            },

            removeNote: async (id) => {
                const { isOnline, addToQueue } = useOfflineStore.getState();

                // Optimistic Update
                set(state => ({
                    notes: state.notes.filter(n => n._id !== id)
                }));

                if (!isOnline) {
                    addToQueue({ type: 'DELETE_NOTE', payload: { id } });
                    return;
                }

                try {
                    await notesService.deleteNote(id);
                } catch (error: any) {
                    set({ error: error.message });
                }
            },

            addGroup: async (data) => {
                const { isOnline, addToQueue } = useOfflineStore.getState();

                // De-duplication: Check for duplicate group names created recently
                const recentDuplicate = get().groups.find(g =>
                    g.name === data.name &&
                    Date.now() - new Date(g.createdAt).getTime() < 500
                );
                if (recentDuplicate) return;

                // Optimistic Update
                const tempId = `temp_g_${Date.now()}`;
                const newGroup: NoteGroup = {
                    _id: tempId,
                    name: data.name,
                    color: data.color || '#7C3AED',
                    description: data.description,
                    isSecret: !!data.isSecret,
                    clientId: tempId,
                    user: 'current_user',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                set(state => ({ groups: [...state.groups, newGroup] }));

                if (!isOnline) {
                    addToQueue({ type: 'CREATE_GROUP', payload: { ...data, tempId, isSecret: !!data.isSecret } });
                    return;
                }

                try {
                    const groupPayload = { ...data, clientId: tempId, isSecret: !!data.isSecret };
                    const serverGroup = await notesService.createGroup(groupPayload);

                    // CRITICAL: Map the local temp ID to the server ID even when online!
                    // This ensures any notes created using this temp ID can be mapped by the SyncService.
                    const { addIdMapping, updateQueuePayload } = useOfflineStore.getState();
                    addIdMapping(tempId, serverGroup._id);
                    updateQueuePayload(tempId, serverGroup._id);

                    set(state => ({
                        groups: state.groups.map(g => g._id === tempId ? serverGroup : g)
                    }));
                } catch (error: any) {
                    console.log('[NotesStore] Group create failed online, adding to queue.');
                    addToQueue({ type: 'CREATE_GROUP', payload: { ...data, tempId, clientId: tempId } });
                }
            },

            updateGroup: async (id, data) => {
                const { isOnline, addToQueue } = useOfflineStore.getState();

                // Optimistic Update
                set(state => ({
                    groups: state.groups.map(g => g._id === id ? { ...g, ...data, updatedAt: new Date().toISOString() } : g)
                }));

                if (!isOnline) {
                    addToQueue({ type: 'UPDATE_GROUP', payload: { id, data } });
                    return;
                }

                try {
                    await notesService.updateGroup(id, data);
                } catch (error: any) {
                    console.log('[NotesStore] Group update failed, adding to queue.');
                    addToQueue({ type: 'UPDATE_GROUP', payload: { id, data } });
                }
            },

            removeGroup: async (id) => {
                const { isOnline, addToQueue } = useOfflineStore.getState();

                set(state => ({
                    groups: state.groups.filter(g => g._id !== id),
                    notes: state.notes.map(n => {
                        const groupId = typeof n.group === 'object' ? n.group?._id : n.group;
                        if (groupId === id) return { ...n, group: null };
                        return n;
                    })
                }));

                if (!isOnline) {
                    addToQueue({ type: 'DELETE_GROUP', payload: { id } });
                    return;
                }

                try {
                    await notesService.deleteGroup(id);
                } catch (error: any) {
                    set({ error: error.message });
                }
            },

            getNotesByGroup: (groupId) => {
                const { notes } = get();
                if (!groupId) return notes;
                return notes.filter(n => {
                    if (typeof n.group === 'object') return n.group?._id === groupId;
                    return n.group === groupId;
                });
            },

            setNotes: (notes) => set({ notes }),
            setGroups: (groups) => set({ groups }),
        }),
        {
            name: 'notes-storage',
            storage: createJSONStorage(() => AsyncStorage)
        }
    )
);
