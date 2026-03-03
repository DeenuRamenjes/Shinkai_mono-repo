import { Schema, model } from 'mongoose';

const eventSchema = new Schema(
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
        date: {
            type: Date,
            required: true,
            index: true,
        },
        startTime: String, // HH:MM format
        endTime: String, // HH:MM format
        category: {
            type: String,
            enum: ['work', 'personal', 'health', 'finance', 'other'],
            default: 'personal',
        },
        mood: {
            type: String,
            enum: ['excellent', 'good', 'neutral', 'bad', 'terrible'],
        },
        tags: [String],
        notes: String,
        isPrivate: {
            type: Boolean,
            default: false,
        },
        reminders: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Reminder',
            },
        ],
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
eventSchema.index({ userId: 1, date: 1 });
eventSchema.index({ userId: 1, _lastModified: 1 });

export default model('Event', eventSchema);
