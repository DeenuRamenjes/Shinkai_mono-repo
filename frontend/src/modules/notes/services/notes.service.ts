import client from '../../../services/api.service';
import { Note, NoteGroup, CreateNoteDTO, CreateGroupDTO } from '../types';

export const notesService = {
    // --- Notes API ---
    getNotes: async (): Promise<Note[]> => {
        const response = await client.get('/notes');
        return response.data;
    },

    createNote: async (data: CreateNoteDTO): Promise<Note> => {
        const response = await client.post('/notes', data);
        return response.data;
    },

    updateNote: async (id: string, data: Partial<CreateNoteDTO>): Promise<Note> => {
        const response = await client.put(`/notes/${id}`, data);
        return response.data;
    },

    deleteNote: async (id: string): Promise<void> => {
        await client.delete(`/notes/${id}`);
    },

    // --- Groups API ---
    getGroups: async (): Promise<NoteGroup[]> => {
        const response = await client.get('/notes/groups');
        return response.data;
    },

    createGroup: async (data: CreateGroupDTO): Promise<NoteGroup> => {
        const response = await client.post('/notes/groups', data);
        return response.data;
    },

    updateGroup: async (id: string, data: Partial<CreateGroupDTO>): Promise<NoteGroup> => {
        const response = await client.put(`/notes/groups/${id}`, data);
        return response.data;
    },

    deleteGroup: async (id: string): Promise<void> => {
        await client.delete(`/notes/groups/${id}`);
    }
};
