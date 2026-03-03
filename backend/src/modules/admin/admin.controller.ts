import { Response } from 'express';
import User from '../auth/user.model.js';
import Note from '../notes/note.model.js';
import NoteGroup from '../notes/group.model.js';
import * as r2Service from '../../services/r2.service.js';

export const getAllUsers = async (req: any, res: Response) => {
    try {
        // Only allow admin/owner access
        if (req.user?.role !== 'owner' && req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const users = await User.find({}, '-password -devices').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error });
    }
};

export const getUserDetails = async (req: any, res: Response) => {
    try {
        // Only allow admin/owner access
        if (req.user?.role !== 'owner' && req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const user = await User.findById(req.params.userId, '-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user', error });
    }
};

export const getUserNotes = async (req: any, res: Response) => {
    try {
        // Only allow admin/owner access
        if (req.user?.role !== 'owner' && req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const userId = req.params.userId;
        const notes = await Note.find({ user: userId })
            .populate('group', 'name color isSecret')
            .sort({ isPinned: -1, updatedAt: -1 });

        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user notes', error });
    }
};

export const getUserGroups = async (req: any, res: Response) => {
    try {
        // Only allow admin/owner access
        if (req.user?.role !== 'owner' && req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const userId = req.params.userId;
        const groups = await NoteGroup.find({ user: userId }).sort({ createdAt: -1 });

        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user groups', error });
    }
};

export const getUserStatistics = async (req: any, res: Response) => {
    try {
        // Only allow admin/owner access
        if (req.user?.role !== 'owner' && req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const userId = req.params.userId;

        const totalNotes = await Note.countDocuments({ user: userId });
        const secretNotes = await Note.countDocuments({ user: userId, isSecret: true });
        const pinnedNotes = await Note.countDocuments({ user: userId, isPinned: true });
        const totalGroups = await NoteGroup.countDocuments({ user: userId });
        const secretGroups = await NoteGroup.countDocuments({ user: userId, isSecret: true });

        res.json({
            totalNotes,
            secretNotes,
            pinnedNotes,
            totalGroups,
            secretGroups,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching statistics', error });
    }
};

export const getUserBackup = async (req: any, res: Response) => {
    try {
        const { userId, version } = req.params;
        const key = `${userId}/${version}/snapshot.json`;

        const data = await r2Service.getFromR2(key);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user backup', error });
    }
};

export const deleteUser = async (req: any, res: Response) => {
    try {
        // Only allow admin/owner access
        if (req.user?.role !== 'owner' && req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const userId = req.params.userId;

        // Delete all user's notes
        await Note.deleteMany({ user: userId });

        // Delete all user's groups
        await NoteGroup.deleteMany({ user: userId });

        // Delete user
        const user = await User.findByIdAndDelete(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user', error });
    }
};
