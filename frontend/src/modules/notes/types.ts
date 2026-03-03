export interface NoteGroup {
    _id: string;
    name: string;
    color: string;
    description?: string;
    isSecret?: boolean;
    user: string;
    createdAt: string;
    updatedAt: string;
    clientId?: string;
    notes?: Note[];
}

export interface Note {
    _id: string;
    title: string;
    content: string;
    user: string;
    group: NoteGroup | string | null;
    isPinned: boolean;
    tags: string[];
    color: string;
    isSecret?: boolean;
    createdAt: string;
    updatedAt: string;
    clientId?: string;
}

export interface CreateNoteDTO {
    title: string;
    content: string;
    group?: string | null;
    isPinned?: boolean;
    tags?: string[];
    color?: string;
    isSecret?: boolean;
}

export interface CreateGroupDTO {
    name: string;
    color?: string;
    description?: string;
    isSecret?: boolean;
    clientId?: string;
}
