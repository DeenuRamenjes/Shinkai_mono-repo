import { Router } from 'express';
import * as adminController from './admin.controller.js';
import { authMiddleware, adminMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// User management
router.get('/users', authMiddleware, adminMiddleware, adminController.getAllUsers);
router.get('/users/:userId', authMiddleware, adminMiddleware, adminController.getUserDetails);
router.get('/users/:userId/notes', authMiddleware, adminMiddleware, adminController.getUserNotes);
router.get('/users/:userId/groups', authMiddleware, adminMiddleware, adminController.getUserGroups);
router.get('/users/:userId/stats', authMiddleware, adminMiddleware, adminController.getUserStatistics);
router.get('/users/:userId/backup/:version', authMiddleware, adminMiddleware, adminController.getUserBackup);
router.delete('/users/:userId', authMiddleware, adminMiddleware, adminController.deleteUser);

export default router;
