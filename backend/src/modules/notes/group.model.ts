import mongoose from 'mongoose';

const noteGroupSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    color: {
        type: String,
        default: '#7C3AED',
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    description: {
        type: String,
        default: '',
    },
    isSecret: {
        type: Boolean,
        default: false,
    },
        _lastModified: {
        type: Date,
        default: Date.now,
        index: true,
    },
    clientId: {
        type: String,
        unique: true,
        sparse: true,
    }
}, { timestamps: true });

// Ensure unique group names per user
noteGroupSchema.index({ name: 1, user: 1 }, { unique: true });

export default mongoose.model('NoteGroup', noteGroupSchema);
