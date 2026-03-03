import { Response } from 'express';

export const getMe = async (req: any, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'User not authenticated' });
        }
        res.json({ user: req.user });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user profile', error });
    }
};

// Separate login/register endpoints are no longer needed as authMiddleware
// handles auto-registration upon first token verification.
