import { Schema, model } from 'mongoose';

const reminderSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
        },
        description: String,
        reminderTime: {
            type: Date,
            required: true,
            index: true,
        },
        reminderType: {
            type: String,
            enum: ['once', 'daily', 'weekly', 'monthly'],
            default: 'once',
        },
        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true,
        },
        isCompleted: {
            type: Boolean,
            default: false,
        },
        completedAt: Date,
        eventId: {
            type: Schema.Types.ObjectId,
            ref: 'Event',
        },
        tags: [String],
        _lastModified: {
            type: Date,
            default: Date.now,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

// Index for efficient querying
reminderSchema.index({ userId: 1, reminderTime: 1 });
reminderSchema.index({ userId: 1, isActive: 1 });
reminderSchema.index({ userId: 1, _lastModified: 1 });

export default model('Reminder', reminderSchema);
