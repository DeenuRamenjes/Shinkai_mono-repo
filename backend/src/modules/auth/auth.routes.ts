import { Router } from 'express';
import * as authController from './auth.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Single endpoint to verify token and get/create user profile
router.get('/me', authMiddleware, authController.getMe);
router.post('/verify', authMiddleware, authController.getMe);

export default router;
