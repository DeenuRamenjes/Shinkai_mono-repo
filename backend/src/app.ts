import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

import authRoutes from './modules/auth/auth.routes';
import notesRoutes from './modules/notes/notes.routes';
import settingsRoutes from './modules/settings/settings.routes';
import backupRoutes from './modules/backups/backup.routes';
import adminRoutes from './modules/admin/admin.routes';
import syncRoutes from './modules/sync/sync.routes';
import timelineRoutes from './modules/timeline/timeline.routes';

const __dirname = path.resolve();

dotenv.config();

// Firebase Admin Initialization
const serviceAccountPath = path.join(process.cwd(), 'config/serviceAccountKey.json');
if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
    console.log('Firebase Admin initialized');
} else {
    console.warn('Firebase Service Account Key not found at:', serviceAccountPath);
    console.warn('Authentication will fail until serviceAccountKey.json is provided.');
}

const app = express();
const port = process.env.PORT || 8000;

// Middlewares
app.use(cors());
app.use(express.json());

// Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'online', timestamp: Date.now() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/backups', backupRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/timeline', timelineRoutes);

// Database Connection
mongoose.connect(process.env.MONGODB_URI!)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

app.get('/', (req, res) => {
    res.send('All-in-One API is running on port ' + port);
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

export default app;
