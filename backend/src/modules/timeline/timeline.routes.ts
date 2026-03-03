import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import TimelineController from './timeline.controller';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// ===== EVENTS =====
router.post('/events', TimelineController.createEvent);
router.get('/events', TimelineController.getEvents);
router.get('/events/:id', TimelineController.getEventById);
router.patch('/events/:id', TimelineController.updateEvent);
router.delete('/events/:id', TimelineController.deleteEvent);

// ===== REMINDERS =====
router.post('/reminders', TimelineController.createReminder);
router.get('/reminders', TimelineController.getReminders);
router.get('/reminders/:id', TimelineController.getReminderById);
router.patch('/reminders/:id', TimelineController.updateReminder);
router.post('/reminders/:id/complete', TimelineController.completeReminder);
router.delete('/reminders/:id', TimelineController.deleteReminder);

export default router;
