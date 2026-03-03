import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    content: {
        type: String,
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'NoteGroup',
        default: null,
    },
    isPinned: {
        type: Boolean,
        default: false,
    },
    tags: [String],
    color: {
        type: String,
        default: '#FFFFFF',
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

export default mongoose.model('Note', noteSchema);
