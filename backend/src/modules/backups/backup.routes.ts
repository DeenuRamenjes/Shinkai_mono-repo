import { Router } from 'express';
import * as backupController from './backup.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.post('/upload', authMiddleware, backupController.uploadBackup);
router.get('/latest', authMiddleware, backupController.getLatestBackup);

export default router;
