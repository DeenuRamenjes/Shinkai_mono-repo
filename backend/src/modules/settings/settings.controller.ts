import { Response } from 'express';
import Settings from './settings.model.js';

export const getSettings = async (req: any, res: Response) => {
    try {
        let settings = await Settings.findOne({ userId: req.user._id });
        if (!settings) {
            settings = new Settings({ userId: req.user._id });
            await settings.save();
        }
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching settings', error });
    }
};

export const updateSettings = async (req: any, res: Response) => {
    try {
        const { theme, accentColor, notificationsEnabled } = req.body;
        let settings = await Settings.findOneAndUpdate(
            { userId: req.user._id },
            {
                theme,
                accentColor,
                notificationsEnabled,
                updatedAt: new Date()
            },
            { new: true, upsert: true }
        );
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: 'Error updating settings', error });
    }
};
