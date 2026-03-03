import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    email: string;
    name?: string;
    avatar?: string;
    firebaseUid: string;
    role: 'user' | 'owner' | 'admin';
    devices: string[];
    status: 'active' | 'suspended';
    lastLogin: Date;
    createdAt: Date;
}

const UserSchema: Schema = new Schema({
    email: { type: String, required: true, unique: true },
    name: { type: String },
    avatar: { type: String },
    firebaseUid: { type: String, required: true, unique: true },
    role: { type: String, enum: ['user', 'owner', 'admin'], default: 'user' },
    devices: [{ type: String }],
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    lastLogin: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IUser>('User', UserSchema);
