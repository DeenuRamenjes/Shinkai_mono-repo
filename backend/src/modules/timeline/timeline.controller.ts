import { Request, Response } from 'express';
import Event from './event.model.js';
import Reminder from './reminder.model.js';

interface AuthRequest extends Request {
    user?: any;
}

class TimelineController {
    // ===== EVENTS =====

    static async createEvent(req: AuthRequest, res: Response) {
        try {
            const { title, description, date, startTime, endTime, category, mood, tags, notes, isPrivate } = req.body;
            const userId = req.user?._id;

            // Validation
            if (!userId) {
                console.error('[Timeline] Missing userId in createEvent. req.user:', req.user);
                return res.status(401).json({ error: 'User not authenticated' });
            }

            if (!title || !date) {
                console.error('[Timeline] Missing required fields:', { title, date });
                return res.status(400).json({ error: 'Title and date are required' });
            }

            console.log('[Timeline] Creating event with data:', { userId, title, date, category });
            
            const event = new Event({
                userId,
                title,
                description,
                date: new Date(date),
                startTime,
                endTime,
                category: category || 'personal',
                mood,
                tags: tags || [],
                notes,
                isPrivate: isPrivate || false,
                _lastModified: Date.now(),
            });

            const saved = await event.save();
            console.log('[Timeline] Event saved successfully:', { _id: saved._id, title: saved.title, userId: saved.userId });
            res.status(201).json(saved);
        } catch (error: any) {
            console.error('[Timeline] createEvent error:', error.message, error.stack);
            res.status(400).json({ error: error.message });
        }
    }

    static async getEvents(req: AuthRequest, res: Response) {
        try {
            const userId = req.user?._id;
            const { startDate, endDate } = req.query;

            let query: any = { userId };

            if (startDate || endDate) {
                query.date = {};
                if (startDate) query.date.$gte = new Date(startDate as string);
                if (endDate) query.date.$lte = new Date(endDate as string);
            }

            const events = await Event.find(query)
                .populate('reminders')
                .sort({ date: 1 })
                .limit(500);

            res.json(events);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getEventById(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.user?._id;

            const event = await Event.findOne({ _id: id, userId }).populate('reminders');

            if (!event) {
                return res.status(404).json({ error: 'Event not found' });
            }

            res.json(event);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateEvent(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.user?._id;
            const updateData = { ...req.body, _lastModified: Date.now() };

            const event = await Event.findOneAndUpdate(
                { _id: id, userId },
                updateData,
                { new: true }
            ).populate('reminders');

            if (!event) {
                return res.status(404).json({ error: 'Event not found' });
            }

            res.json(event);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    static async deleteEvent(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.user?._id;

            console.log('[Timeline] Deleting event:', { id, userId });
            
            const event = await Event.findOneAndDelete({ _id: id, userId });

            if (!event) {
                console.log('[Timeline] Event not found for deletion:', { id, userId });
                return res.status(404).json({ error: 'Event not found' });
            }

            console.log('[Timeline] Event deleted successfully:', id);
            
            // Delete associated reminders
            await Reminder.deleteMany({ eventId: id });

            res.json({ message: 'Event deleted', event });
        } catch (error: any) {
            console.error('[Timeline] deleteEvent error:', error.message);
            res.status(500).json({ error: error.message });
        }
    }

    // ===== REMINDERS =====

    static async createReminder(req: AuthRequest, res: Response) {
        try {
            const { title, description, reminderTime, reminderType, priority, eventId, tags } = req.body;
            const userId = req.user?._id;

            // Validation
            if (!userId) {
                console.error('[Timeline] Missing userId in createReminder. req.user:', req.user);
                return res.status(401).json({ error: 'User not authenticated' });
            }

            if (!title || !reminderTime) {
                return res.status(400).json({ error: 'Title and reminderTime are required' });
            }

            const reminder = new Reminder({
                userId,
                title,
                description,
                reminderTime: new Date(reminderTime),
                reminderType: reminderType || 'once',
                priority: priority || 'medium',
                eventId,
                tags: tags || [],
                _lastModified: Date.now(),
            });

            console.log('[Timeline] Creating reminder:', { userId, title, reminderTime });
            const saved = await reminder.save();
            console.log('[Timeline] Reminder saved successfully:', saved._id);
            res.status(201).json(saved);
        } catch (error: any) {
            console.error('[Timeline] createReminder error:', error);
            res.status(400).json({ error: error.message });
        }
    }

    static async getReminders(req: AuthRequest, res: Response) {
        try {
            const userId = req.user?._id;
            const { isActive } = req.query;

            let query: any = { userId };
            if (isActive !== undefined) {
                query.isActive = isActive === 'true';
            }

            const reminders = await Reminder.find(query)
                .populate('eventId')
                .sort({ reminderTime: 1 })
                .limit(500);

            res.json(reminders);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async getReminderById(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.user?._id;

            const reminder = await Reminder.findOne({ _id: id, userId }).populate('eventId');

            if (!reminder) {
                return res.status(404).json({ error: 'Reminder not found' });
            }

            res.json(reminder);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async updateReminder(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.user?._id;
            const updateData = { ...req.body, _lastModified: Date.now() };

            const reminder = await Reminder.findOneAndUpdate(
                { _id: id, userId },
                updateData,
                { new: true }
            ).populate('eventId');

            if (!reminder) {
                return res.status(404).json({ error: 'Reminder not found' });
            }

            res.json(reminder);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    static async completeReminder(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.user?._id;

            const reminder = await Reminder.findOneAndUpdate(
                { _id: id, userId },
                {
                    isCompleted: true,
                    completedAt: Date.now(),
                    _lastModified: Date.now(),
                },
                { new: true }
            ).populate('eventId');

            if (!reminder) {
                return res.status(404).json({ error: 'Reminder not found' });
            }

            res.json(reminder);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    static async deleteReminder(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const userId = req.user?._id;

            const reminder = await Reminder.findOneAndDelete({ _id: id, userId });

            if (!reminder) {
                return res.status(404).json({ error: 'Reminder not found' });
            }

            res.json({ message: 'Reminder deleted', reminder });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}

export default TimelineController;
