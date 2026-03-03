import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware.js';
import SyncController from './sync.controller.js';

const router = Router();

// Batch sync - process multiple offline actions
router.post('/batch', authMiddleware, SyncController.batchSync);

// Timeline sync - sync timeline events and reminders
router.post('/timeline', authMiddleware, SyncController.syncTimeline);

// Get sync status and metadata
router.get('/status', authMiddleware, SyncController.getSyncStatus);

// Health check - no auth required
router.get('/health', SyncController.health);

export default router;
