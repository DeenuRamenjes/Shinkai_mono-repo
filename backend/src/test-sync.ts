import mongoose from 'mongoose';
import assert from 'assert';
import SyncController from './modules/sync/sync.controller.js';

// We need to bypass the actual mongoose models since we don't have a DB connection.
// So we will patch the models before testing.
import Note from './modules/notes/note.model.js';
import Group from './modules/notes/group.model.js';
import Event from './modules/timeline/event.model.js';
import Reminder from './modules/timeline/reminder.model.js';

// Simple mock for mongoose models
class MockModel {
    data: any = {};

    findOne = async (query: any) => {
        if (query._id && this.data[query._id]) {
            return { ...this.data[query._id], ...query };
        }
        return null;
    };

    findOneAndUpdate = async (query: any, update: any, options: any) => {
        if (query._id && this.data[query._id]) {
            this.data[query._id] = { ...this.data[query._id], ...update };
            return this.data[query._id];
        }
        return null;
    };

    findOneAndDelete = async (query: any) => {
        if (query._id && this.data[query._id]) {
            const deleted = this.data[query._id];
            delete this.data[query._id];
            return deleted;
        }
        return null;
    };

    constructor(initData?: any) {}
    async save() {
        return { _id: new mongoose.Types.ObjectId(), ...this };
    }
}

const mockNoteModel = new MockModel();
const mockGroupModel = new MockModel();
const mockEventModel = new MockModel();
const mockReminderModel = new MockModel();

// Patch Note model methods
Note.findOne = mockNoteModel.findOne as any;
Note.findOneAndUpdate = mockNoteModel.findOneAndUpdate as any;
Note.findOneAndDelete = mockNoteModel.findOneAndDelete as any;
Note.prototype.save = mockNoteModel.save as any;

// Set some test data
const noteIdServerWins = new mongoose.Types.ObjectId().toString();
const noteIdClientWins = new mongoose.Types.ObjectId().toString();

const now = Date.now();

mockNoteModel.data[noteIdServerWins] = {
    _id: noteIdServerWins,
    title: "Server Note",
    _lastModified: new Date(now + 10000) // Server is newer (future)
};

mockNoteModel.data[noteIdClientWins] = {
    _id: noteIdClientWins,
    title: "Client Note",
    _lastModified: new Date(now - 10000) // Server is older (past)
};

async function runTests() {
    console.log("Running SyncController tests...");

    // Mock express req/res
    const req = {
        user: { _id: new mongoose.Types.ObjectId().toString() },
        body: {
            deviceId: 'test-device-1',
            actions: [
                {
                    id: 'action-1',
                    type: 'UPDATE_NOTE',
                    payload: {
                        id: noteIdServerWins,
                        title: "Client update",
                        _lastModified: now // Older than server
                    }
                },
                {
                    id: 'action-2',
                    type: 'UPDATE_NOTE',
                    payload: {
                        id: noteIdClientWins,
                        title: "Client update 2",
                        _lastModified: now // Newer than server
                    }
                }
            ],
            lastSyncTime: 0
        }
    };

    let responseData: any = null;
    let statusCode: number = 200;

    const res = {
        status: (code: number) => {
            statusCode = code;
            return res;
        },
        json: (data: any) => {
            responseData = data;
        }
    };

    // Run batch sync
    await SyncController.batchSync(req as any, res as any);

    try {
        // Assertions
        assert.strictEqual(statusCode, 200, 'Expected status code to be 200');
        assert.strictEqual(responseData.success, true, 'Expected success to be true');

        // Action 1 should be a conflict
        assert.strictEqual(responseData.conflicts.length, 1, 'Expected exactly 1 conflict');
        assert.strictEqual(responseData.conflicts[0].actionId, 'action-1', 'Expected action-1 to cause conflict');
        assert.strictEqual(responseData.conflicts[0].serverData.title, 'Server Note', 'Expected server data to be returned in conflict');

        // Action 2 should be successful
        assert.strictEqual(responseData.successful.length, 1, 'Expected exactly 1 successful action');
        assert.strictEqual(responseData.successful[0].actionId, 'action-2', 'Expected action-2 to be successful');
        assert.strictEqual(responseData.successful[0].data.title, 'Client update 2', 'Expected title to be updated');

        console.log("✅ All SyncController tests passed!");
    } catch (e: any) {
        console.error("❌ Test failed:", e.message);
        process.exit(1);
    }
}

runTests();
