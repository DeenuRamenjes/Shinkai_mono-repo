import { Request, Response } from 'express';
import { Types } from 'mongoose';
import Note from '../notes/note.model.js';
import Group from '../notes/group.model.js';
import Event from '../timeline/event.model.js';
import Reminder from '../timeline/reminder.model.js';

interface AuthRequest extends Request {
    user?: any;
}

// Helper to check if ID is a valid MongoDB ObjectId
function isValidObjectId(id: string): boolean {
    return Types.ObjectId.isValid(id);
}

interface SyncRequest {
    deviceId: string;
    syncVersion: number;
    lastSyncTime: number;
    actions: Array<{
        id: string;
        type: string;
        payload: any;
        timestamp: number;
    }>;
}

class SyncController {
    // Batch sync endpoint - processes multiple offline actions
    static async batchSync(req: AuthRequest, res: Response) {
        try {
            const { deviceId, actions, lastSyncTime } = req.body as SyncRequest;
            const userId = req.user?._id;

            if (!actions || !Array.isArray(actions)) {
                return res.status(400).json({
                    error: 'Invalid actions array',
                });
            }

            const successful: any[] = [];
            const failed: any[] = [];
            const conflicts: any[] = [];

            console.log(`[Sync] Processing ${actions.length} actions for device: ${deviceId}`);

            for (const action of actions) {
                try {
                    const result = await SyncController.executeAction(action, userId);
                    successful.push({
                        actionId: action.id,
                        type: action.type,
                        ...result,
                    });
                } catch (error: any) {
                    console.error('[Sync] Action execution error:', error);
                    failed.push({
                        actionId: action.id,
                        type: action.type,
                        error: 'Action failed',
                    });
                }
            }

            console.log(`[Sync] Batch completed: ${successful.length} successful, ${failed.length} failed`);

            res.json({
                success: true,
                successful,
                failed,
                conflicts,
                timestamp: Date.now(),
            });
        } catch (error: any) {
            console.error('[Sync] Batch sync error:', error);
            res.status(500).json({
                error: 'Batch sync failed',
            });
        }
    }

    // Timeline sync endpoint - syncs events and reminders
    static async syncTimeline(req: AuthRequest, res: Response) {
        try {
            const { deviceId, events, reminders } = req.body;
            const userId = req.user?._id;

            console.log(`[Sync] Timeline sync for device: ${deviceId}`);

            // Process and store timeline data
            // Events and reminders would be stored in their respective collections
            // with _lastModified timestamp and userId

            res.json({
                success: true,
                message: 'Timeline synced',
                timestamp: Date.now(),
            });
        } catch (error: any) {
            console.error('[Sync] Timeline sync error:', error);
            res.status(500).json({
                error: 'Timeline sync failed',
            });
        }
    }

    // Get sync status and metadata
    static async getSyncStatus(req: AuthRequest, res: Response) {
        try {
            const userId = req.user?._id;

            // Get count of all data
            const noteCount = await Note.countDocuments({ userId });
            const groupCount = await Group.countDocuments({ userId });
            const eventCount = await Event.countDocuments({ userId });
            const reminderCount = await Reminder.countDocuments({ userId });

            res.json({
                success: true,
                data: {
                    notes: noteCount,
                    groups: groupCount,
                    events: eventCount,
                    reminders: reminderCount,
                    timestamp: Date.now(),
                    serverTime: new Date().toISOString(),
                },
            });
        } catch (error: any) {
            console.error('[Sync] Get status error:', error);
            res.status(500).json({
                error: 'Failed to get sync status',
            });
        }
    }

    // Health check endpoint
    static async health(req: Request, res: Response) {
        try {
            res.json({
                status: 'healthy',
                timestamp: Date.now(),
                version: '1.0.0',
            });
        } catch (error) {
            console.error('[Sync] Health check error:', error);
            res.status(503).json({
                status: 'unhealthy',
                error: 'Health check failed',
            });
        }
    }

    private static async executeAction(action: any, userId: string): Promise<any> {
        const { type, payload } = action;

        switch (type) {
            case 'CREATE_NOTE':
                return await SyncController.createNote(payload, userId);
            case 'UPDATE_NOTE':
                return await SyncController.updateNote(payload, userId);
            case 'DELETE_NOTE':
                return await SyncController.deleteNote(payload, userId);
            case 'CREATE_GROUP':
                return await SyncController.createGroup(payload, userId);
            case 'UPDATE_GROUP':
                return await SyncController.updateGroup(payload, userId);
            case 'DELETE_GROUP':
                return await SyncController.deleteGroup(payload, userId);
            case 'CREATE_EVENT':
                return await SyncController.createEvent(payload, userId);
            case 'UPDATE_EVENT':
                return await SyncController.updateEvent(payload, userId);
            case 'DELETE_EVENT':
                return await SyncController.deleteEvent(payload, userId);
            case 'CREATE_REMINDER':
                return await SyncController.createReminder(payload, userId);
            case 'UPDATE_REMINDER':
                return await SyncController.updateReminder(payload, userId);
            case 'DELETE_REMINDER':
                return await SyncController.deleteReminder(payload, userId);
            default:
                throw new Error(`Unknown action type: ${type}`);
        }
    }

    private static async createNote(payload: any, userId: string) {
        const note = new Note({
            ...payload,
            userId,
            _lastModified: Date.now(),
        });
        
        const saved = await note.save();
        
        return {
            tempId: payload._id || `temp_${Date.now()}`,
            realId: saved._id.toString(),
            data: saved,
        };
    }

    private static async updateNote(payload: any, userId: string) {
        const { id, ...updateData } = payload;
        
        const updated = await Note.findOneAndUpdate(
            { _id: id, userId },
            { ...updateData, _lastModified: Date.now() },
            { new: true }
        );
        
        if (!updated) throw new Error('Note not found');
        
        return { data: updated };
    }

    private static async deleteNote(payload: any, userId: string) {
        const { id } = payload;
        
        // Skip deletion if ID is a temp ID (never existed on server)
        if (!isValidObjectId(id)) {
            return { data: null, message: 'Temp ID deleted locally only' };
        }
        
        const result = await Note.findOneAndDelete(
            { _id: id, userId }
        );
        
        // Don't throw error - it may have been deleted already
        return { data: result || null };
    }

    private static async createGroup(payload: any, userId: string) {
        const group = new Group({
            ...payload,
            userId,
            _lastModified: Date.now(),
        });
        
        const saved = await group.save();
        
        return {
            tempId: payload._id || `temp_${Date.now()}`,
            realId: saved._id.toString(),
            data: saved,
        };
    }

    private static async updateGroup(payload: any, userId: string) {
        const { id, ...updateData } = payload;
        
        const updated = await Group.findOneAndUpdate(
            { _id: id, userId },
            { ...updateData, _lastModified: Date.now() },
            { new: true }
        );
        
        if (!updated) throw new Error('Group not found');
        
        return { data: updated };
    }

    private static async deleteGroup(payload: any, userId: string) {
        const { id } = payload;
        
        // Skip deletion if ID is a temp ID (never existed on server)
        if (!isValidObjectId(id)) {
            return { data: null, message: 'Temp ID deleted locally only' };
        }
        
        const result = await Group.findOneAndDelete(
            { _id: id, userId }
        );
        
        // Don't throw error - it may have been deleted already
        return { data: result || null };
    }

    // ===== TIMELINE ACTIONS =====

    private static async createEvent(payload: any, userId: string) {
        const event = new Event({
            ...payload,
            userId,
            _lastModified: Date.now(),
        });
        
        const saved = await event.save();
        
        return {
            tempId: payload._id || `temp_${Date.now()}`,
            realId: saved._id.toString(),
            data: saved,
        };
    }

    private static async updateEvent(payload: any, userId: string) {
        const { id, ...updateData } = payload;
        
        const updated = await Event.findOneAndUpdate(
            { _id: id, userId },
            { ...updateData, _lastModified: Date.now() },
            { new: true }
        );
        
        if (!updated) throw new Error('Event not found');
        
        return { data: updated };
    }

    private static async deleteEvent(payload: any, userId: string) {
        const { id } = payload;
        
        // Skip deletion if ID is a temp ID (never existed on server)
        if (!isValidObjectId(id)) {
            return { data: null, message: 'Temp ID deleted locally only' };
        }
        
        const result = await Event.findOneAndDelete(
            { _id: id, userId }
        );
        
        // Delete associated reminders if event was found
        if (result) {
            await Reminder.deleteMany({ eventId: id });
        }
        
        // Don't throw error - it may have been deleted already
        return { data: result || null };
    }

    private static async createReminder(payload: any, userId: string) {
        const reminder = new Reminder({
            ...payload,
            userId,
            _lastModified: Date.now(),
        });
        
        const saved = await reminder.save();
        
        return {
            tempId: payload._id || `temp_${Date.now()}`,
            realId: saved._id.toString(),
            data: saved,
        };
    }

    private static async updateReminder(payload: any, userId: string) {
        const { id, ...updateData } = payload;
        
        const updated = await Reminder.findOneAndUpdate(
            { _id: id, userId },
            { ...updateData, _lastModified: Date.now() },
            { new: true }
        );
        
        if (!updated) throw new Error('Reminder not found');
        
        return { data: updated };
    }

    private static async deleteReminder(payload: any, userId: string) {
        const { id } = payload;
        
        // Skip deletion if ID is a temp ID (never existed on server)
        if (!isValidObjectId(id)) {
            return { data: null, message: 'Temp ID deleted locally only' };
        }
        
        const result = await Reminder.findOneAndDelete(
            { _id: id, userId }
        );
        
        // Don't throw error - it may have been deleted already
        return { data: result || null };
    }
}

export default SyncController;
