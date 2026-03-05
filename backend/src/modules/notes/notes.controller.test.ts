import { getNotes, createNote, updateNote, deleteNote, getGroups, createGroup, updateGroup, deleteGroup } from './notes.controller.js';
import Note from './note.model.js';
import NoteGroup from './group.model.js';
import { Response } from 'express';

jest.mock('./note.model.js');
jest.mock('./group.model.js');

describe('Notes Controller', () => {
    let mockRequest: any;
    let mockResponse: any;

    beforeEach(() => {
        mockRequest = {
            user: { _id: 'user123' },
            body: {},
            params: {}
        };
        mockResponse = {
            json: jest.fn().mockReturnThis(),
            status: jest.fn().mockReturnThis()
        };
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('getNotes', () => {
        it('should return all notes for the user', async () => {
            const mockNotes = [{ title: 'Note 1' }, { title: 'Note 2' }];
            (Note.find as jest.Mock).mockReturnValue({
                sort: jest.fn().mockResolvedValue(mockNotes)
            });

            await getNotes(mockRequest, mockResponse as Response);

            expect(Note.find).toHaveBeenCalledWith({ user: 'user123' });
            expect(mockResponse.json).toHaveBeenCalledWith(mockNotes);
        });

        it('should handle errors when fetching notes', async () => {
            (Note.find as jest.Mock).mockReturnValue({
                sort: jest.fn().mockRejectedValue(new Error('Database error'))
            });

            await getNotes(mockRequest, mockResponse as Response);

            expect(mockResponse.status).toHaveBeenCalledWith(500);
            expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Error fetching notes', error: expect.any(Error) });
        });
    });

    describe('createNote', () => {
        it('should create a new note', async () => {
            mockRequest.body = { title: 'New Note', content: 'Content' };
            const mockSavedNote = { ...mockRequest.body, user: 'user123' };

            // Mocking constructor
            (Note as unknown as jest.Mock).mockImplementation(() => ({
                save: jest.fn().mockResolvedValue(mockSavedNote),
                ...mockSavedNote
            }));

            await createNote(mockRequest, mockResponse as Response);

            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({ title: 'New Note' }));
        });

        it('should handle duplicate clientId', async () => {
            mockRequest.body = { title: 'New Note', content: 'Content', clientId: 'client123' };
            const existingNote = { title: 'Existing Note', clientId: 'client123' };

            (Note as unknown as jest.Mock).mockImplementation(() => ({
                save: jest.fn().mockRejectedValue({ code: 11000 })
            }));
            (Note.findOne as jest.Mock).mockResolvedValue(existingNote);

            await createNote(mockRequest, mockResponse as Response);

            expect(Note.findOne).toHaveBeenCalledWith({ clientId: 'client123', user: 'user123' });
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith(existingNote);
        });
    });

    describe('updateNote', () => {
        it('should update an existing note', async () => {
            mockRequest.params.id = 'note123';
            mockRequest.body = { title: 'Updated Title' };
            const updatedNote = { _id: 'note123', title: 'Updated Title' };

            (Note.findOneAndUpdate as jest.Mock).mockResolvedValue(updatedNote);

            await updateNote(mockRequest, mockResponse as Response);

            expect(Note.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: 'note123', user: 'user123' },
                mockRequest.body,
                { new: true }
            );
            expect(mockResponse.json).toHaveBeenCalledWith(updatedNote);
        });

        it('should return 404 if note not found', async () => {
            mockRequest.params.id = 'notfound';
            (Note.findOneAndUpdate as jest.Mock).mockResolvedValue(null);

            await updateNote(mockRequest, mockResponse as Response);

            expect(mockResponse.status).toHaveBeenCalledWith(404);
        });
    });

    describe('deleteNote', () => {
        it('should delete a note', async () => {
            mockRequest.params.id = 'note123';
            (Note.findOneAndDelete as jest.Mock).mockResolvedValue({ _id: 'note123' });

            await deleteNote(mockRequest, mockResponse as Response);

            expect(Note.findOneAndDelete).toHaveBeenCalledWith({ _id: 'note123', user: 'user123' });
            expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Note deleted successfully' });
        });
    });

    describe('getGroups', () => {
        it('should return all groups for the user', async () => {
            const mockGroups = [{ name: 'Group 1' }];
            (NoteGroup.find as jest.Mock).mockResolvedValue(mockGroups);

            await getGroups(mockRequest, mockResponse as Response);

            expect(NoteGroup.find).toHaveBeenCalledWith({ user: 'user123' });
            expect(mockResponse.json).toHaveBeenCalledWith(mockGroups);
        });
    });

    describe('createGroup', () => {
        it('should create a new group', async () => {
            mockRequest.body = { name: 'New Group' };
            const mockSavedGroup = { ...mockRequest.body, user: 'user123' };

            (NoteGroup as unknown as jest.Mock).mockImplementation(() => ({
                save: jest.fn().mockResolvedValue(mockSavedGroup),
                ...mockSavedGroup
            }));

            await createGroup(mockRequest, mockResponse as Response);

            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({ name: 'New Group' }));
        });
    });

    describe('updateGroup', () => {
        it('should update a group', async () => {
            mockRequest.params.id = 'group123';
            mockRequest.body = { name: 'Updated Group' };
            const updatedGroup = { _id: 'group123', name: 'Updated Group' };

            (NoteGroup.findOneAndUpdate as jest.Mock).mockResolvedValue(updatedGroup);

            await updateGroup(mockRequest, mockResponse as Response);

            expect(NoteGroup.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: 'group123', user: 'user123' },
                mockRequest.body,
                { new: true }
            );
            expect(mockResponse.json).toHaveBeenCalledWith(updatedGroup);
        });
    });

    describe('deleteGroup', () => {
        it('should delete a group and ungroup notes', async () => {
            mockRequest.params.id = 'group123';
            (NoteGroup.findOneAndDelete as jest.Mock).mockResolvedValue({ _id: 'group123' });

            await deleteGroup(mockRequest, mockResponse as Response);

            expect(Note.updateMany).toHaveBeenCalledWith(
                { group: 'group123', user: 'user123' },
                { $set: { group: null } }
            );
            expect(NoteGroup.findOneAndDelete).toHaveBeenCalledWith({ _id: 'group123', user: 'user123' });
            expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Group deleted successfully and notes ungrouped' });
        });
    });
});
