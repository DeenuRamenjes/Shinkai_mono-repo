import { Response, NextFunction } from 'express';
import admin from 'firebase-admin';
import User from '../modules/auth/user.model.js';

export const authMiddleware = async (req: any, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    const idToken = authHeader.split('Bearer ')[1];

    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const { uid, email, name, picture } = decodedToken;

        let user = await User.findOne({ firebaseUid: uid });

        if (!user) {
            // Auto-register user if not exists
            user = new User({
                firebaseUid: uid,
                email: email!,
                name: name || '',
                avatar: picture || '',
                role: 'user',
                lastLogin: new Date(),
            });

            // First user is owner
            const userCount = await User.countDocuments();
            if (userCount === 0) {
                user.role = 'owner';
            }

            await user.save();
        } else {
            user.lastLogin = new Date();
            await user.save();
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Firebase Auth Error:', error);
        return res.status(401).json({ message: 'Unauthorized: Invalid token' });
    }
};

export const adminMiddleware = (req: any, res: Response, next: NextFunction) => {
    if (req.user && (req.user.role === 'owner' || req.user.role === 'admin')) {
        next();
    } else {
        res.status(403).json({ message: 'Forbidden: Admin access required' });
    }
};

export const ownerMiddleware = (req: any, res: Response, next: NextFunction) => {
    if (req.user && req.user.role === 'owner') {
        next();
    } else {
        res.status(403).json({ message: 'Forbidden: Owner access required' });
    }
};
