import { Response } from 'express';
import * as r2Service from '../../services/r2.service.js';

export const uploadBackup = async (req: any, res: Response) => {
    try {
        const { snapshot, version } = req.body;
        const userId = req.user._id;
        const key = `${userId}/${version}/snapshot.json`;

        await r2Service.uploadToR2(key, snapshot);

        res.json({ message: 'Backup uploaded successfully', key });
    } catch (error) {
        res.status(500).json({ message: 'Error uploading backup', error });
    }
};

export const getLatestBackup = async (req: any, res: Response) => {
    try {
        const { version } = req.query;
        const userId = req.user._id;
        const key = `${userId}/${version}/snapshot.json`;

        const data = await r2Service.getFromR2(key);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching backup', error });
    }
};
