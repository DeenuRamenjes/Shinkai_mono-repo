import { Router } from 'express';
import * as notesController from './notes.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Notes Routes
router.get('/', authMiddleware, notesController.getNotes);
router.post('/', authMiddleware, notesController.createNote);
router.put('/:id', authMiddleware, notesController.updateNote);
router.delete('/:id', authMiddleware, notesController.deleteNote);

// Groups Routes
router.get('/groups', authMiddleware, notesController.getGroups);
router.post('/groups', authMiddleware, notesController.createGroup);
router.put('/groups/:id', authMiddleware, notesController.updateGroup);
router.delete('/groups/:id', authMiddleware, notesController.deleteGroup);

export default router;
