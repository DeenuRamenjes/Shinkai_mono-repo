import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
    userId: mongoose.Types.ObjectId;
    theme: 'dark' | 'light';
    accentColor: string;
    notificationsEnabled: boolean;
    updatedAt: Date;
}

const SettingsSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    accentColor: { type: String, default: '#6200ee' },
    notificationsEnabled: { type: Boolean, default: true },
    updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model<ISettings>('Settings', SettingsSchema);
