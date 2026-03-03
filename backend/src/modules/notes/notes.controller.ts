import { Response } from 'express';
import Note from './note.model.js';
import NoteGroup from './group.model.js';

// --- Notes Controllers ---

// --- Notes Controllers ---

export const getNotes = async (req: any, res: Response) => {
    try {
        // Fetch ALL notes for the user (including those in groups)
        const notes = await Note.find({ user: req.user._id })
            .sort({ isPinned: -1, updatedAt: -1 });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notes', error });
    }
};

export const createNote = async (req: any, res: Response) => {
    try {
        // Sanitize group ID: if it's a temp ID from frontend that wasn't mapped, treat as null
        if (req.body.group && typeof req.body.group === 'string' && req.body.group.startsWith('temp_')) {
            req.body.group = null;
        }

        if (req.body.clientId) {
            const existingNote = await Note.findOne({ clientId: req.body.clientId, user: req.user._id });
            if (existingNote) {
                console.log(`[Backend] Returning existing note (Pre-check) for clientId: ${req.body.clientId}`);
                return res.status(200).json(existingNote);
            }
        }

        const note = new Note({
            ...req.body,
            user: req.user._id
        });
        await note.save();
        res.status(201).json(note);
    } catch (error: any) {
        if (error.code === 11000 && req.body.clientId) {
            console.log(`[Backend] Resolved duplicate for clientId: ${req.body.clientId}`);
            const existingNote = await Note.findOne({ clientId: req.body.clientId, user: req.user._id });
            return res.status(200).json(existingNote);
        }
        console.error('Create Note Error', error);
        res.status(500).json({ message: 'Error creating note', error });
    }
};

export const updateNote = async (req: any, res: Response) => {
    try {
        // Sanitize group ID: if it's a temp ID from frontend that wasn't mapped, treat as null
        if (req.body.group && typeof req.body.group === 'string' && req.body.group.startsWith('temp_')) {
            req.body.group = null;
        }

        const note = await Note.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            req.body,
            { new: true }
        );
        if (!note) return res.status(404).json({ message: 'Note not found' });
        res.json(note);
    } catch (error) {
        res.status(500).json({ message: 'Error updating note', error });
    }
};

export const deleteNote = async (req: any, res: Response) => {
    try {
        const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!note) return res.status(404).json({ message: 'Note not found' });
        res.json({ message: 'Note deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting note', error });
    }
};

// --- Group Controllers ---

export const getGroups = async (req: any, res: Response) => {
    try {
        const groups = await NoteGroup.find({ user: req.user._id });
        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching groups', error });
    }
};

export const createGroup = async (req: any, res: Response) => {
    try {
        // Idempotency check
        if (req.body.clientId) {
            const existingGroup = await NoteGroup.findOne({ clientId: req.body.clientId, user: req.user._id });
            if (existingGroup) {
                console.log(`[Backend] Returning existing group for clientId: ${req.body.clientId}`);
                return res.status(200).json(existingGroup);
            }
        }

        const group = new NoteGroup({
            ...req.body,
            user: req.user._id
        });
        await group.save();
        res.status(201).json(group);
    } catch (error: any) {
        if (error.code === 11000 && req.body.clientId) {
            const existingGroup = await NoteGroup.findOne({ clientId: req.body.clientId, user: req.user._id });
            return res.status(200).json(existingGroup);
        }
        res.status(500).json({ message: 'Error creating group', error });
    }
};

export const updateGroup = async (req: any, res: Response) => {
    try {
        const group = await NoteGroup.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            req.body,
            { new: true }
        );
        if (!group) return res.status(404).json({ message: 'Group not found' });
        res.json(group);
    } catch (error) {
        res.status(500).json({ message: 'Error updating group', error });
    }
};

export const deleteGroup = async (req: any, res: Response) => {
    try {
        // Ungroup notes before deleting the group
        await Note.updateMany(
            { group: req.params.id, user: req.user._id },
            { $set: { group: null } }
        );

        const group = await NoteGroup.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!group) return res.status(404).json({ message: 'Group not found' });
        res.json({ message: 'Group deleted successfully and notes ungrouped' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting group', error });
    }
};
