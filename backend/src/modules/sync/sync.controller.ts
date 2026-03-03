import { Request, Response } from "express";
import { Types } from "mongoose";
import Note from "../notes/note.model.js";
import Group from "../notes/group.model.js";
import Event from "../timeline/event.model.js";
import Reminder from "../timeline/reminder.model.js";

interface AuthRequest extends Request {
  user?: any;
}

// Helper to check if ID is a valid MongoDB ObjectId
function isValidObjectId(id: string): boolean {
  return Types.ObjectId.isValid(id);
}

interface SyncRequest {
  deviceId: string;
  syncVersion: number;
  lastSyncTime: number;
  actions: Array<{
    id: string;
    type: string;
    payload: any;
    timestamp: number;
  }>;
}

class ConflictError extends Error {
  public conflictData: any;
  constructor(message: string, conflictData: any) {
    super(message);
    this.name = "ConflictError";
    this.conflictData = conflictData;
  }
}

class SyncController {
  // Batch sync endpoint - processes multiple offline actions
  static async batchSync(req: AuthRequest, res: Response) {
    try {
      const { deviceId, actions, lastSyncTime } = req.body as SyncRequest;
      const user = req.user?._id;

      if (!actions || !Array.isArray(actions)) {
        return res.status(400).json({
          error: "Invalid actions array",
        });
      }

      const successful: any[] = [];
      const failed: any[] = [];
      const conflicts: any[] = [];

      console.log(
        `[Sync] Processing ${actions.length} actions for device: ${deviceId}`,
      );

      for (const action of actions) {
        try {
          const result = await SyncController.executeAction(action, user);
          successful.push({
            actionId: action.id,
            type: action.type,
            ...result,
          });
        } catch (error: any) {
          if (error instanceof ConflictError) {
            conflicts.push({
              actionId: action.id,
              type: action.type,
              ...error.conflictData,
            });
          } else {
            failed.push({
              actionId: action.id,
              type: action.type,
              error: error.message,
            });
          }
        }
      }

      console.log(
        `[Sync] Batch completed: ${successful.length} successful, ${failed.length} failed`,
      );

      res.json({
        success: true,
        successful,
        failed,
        conflicts,
        timestamp: Date.now(),
      });
    } catch (error: any) {
      console.error("[Sync] Batch sync error:", error);
      res.status(500).json({
        error: error.message || "Batch sync failed",
      });
    }
  }

  // Timeline sync endpoint - syncs events and reminders
  static async syncTimeline(req: AuthRequest, res: Response) {
    try {
      const { deviceId, events, reminders } = req.body;
      const user = req.user?._id;

      console.log(`[Sync] Timeline sync for device: ${deviceId}`);

      // Process and store timeline data
      // Events and reminders would be stored in their respective collections
      // with _lastModified timestamp and user

      res.json({
        success: true,
        message: "Timeline synced",
        timestamp: Date.now(),
      });
    } catch (error: any) {
      console.error("[Sync] Timeline sync error:", error);
      res.status(500).json({
        error: error.message || "Timeline sync failed",
      });
    }
  }

  // Get sync status and metadata
  static async getSyncStatus(req: AuthRequest, res: Response) {
    try {
      const user = req.user?._id;

      // Get count of all data
      const noteCount = await Note.countDocuments({ user });
      const groupCount = await Group.countDocuments({ user });
      const eventCount = await Event.countDocuments({ userId: user });
      const reminderCount = await Reminder.countDocuments({ userId: user });

      res.json({
        success: true,
        data: {
          notes: noteCount,
          groups: groupCount,
          events: eventCount,
          reminders: reminderCount,
          timestamp: Date.now(),
          serverTime: new Date().toISOString(),
        },
      });
    } catch (error: any) {
      console.error("[Sync] Get status error:", error);
      res.status(500).json({
        error: error.message || "Failed to get sync status",
      });
    }
  }

  // Health check endpoint
  static async health(req: Request, res: Response) {
    try {
      res.json({
        status: "healthy",
        timestamp: Date.now(),
        version: "1.0.0",
      });
    } catch (error) {
      res.status(503).json({
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  private static async executeAction(action: any, user: string): Promise<any> {
    const { type, payload } = action;

    switch (type) {
      case "CREATE_NOTE":
        return await SyncController.createNote(payload, user);
      case "UPDATE_NOTE":
        return await SyncController.updateNote(payload, user);
      case "DELETE_NOTE":
        return await SyncController.deleteNote(payload, user);
      case "CREATE_GROUP":
        return await SyncController.createGroup(payload, user);
      case "UPDATE_GROUP":
        return await SyncController.updateGroup(payload, user);
      case "DELETE_GROUP":
        return await SyncController.deleteGroup(payload, user);
      case "CREATE_EVENT":
        return await SyncController.createEvent(payload, user);
      case "UPDATE_EVENT":
        return await SyncController.updateEvent(payload, user);
      case "DELETE_EVENT":
        return await SyncController.deleteEvent(payload, user);
      case "CREATE_REMINDER":
        return await SyncController.createReminder(payload, user);
      case "UPDATE_REMINDER":
        return await SyncController.updateReminder(payload, user);
      case "DELETE_REMINDER":
        return await SyncController.deleteReminder(payload, user);
      default:
        throw new Error(`Unknown action type: ${type}`);
    }
  }

  private static async createNote(payload: any, user: string) {
    const note = new Note({
      ...payload,
      user,
      _lastModified: Date.now(),
    });

    const saved = await note.save();

    return {
      tempId: payload._id || `temp_${Date.now()}`,
      realId: saved._id.toString(),
      data: saved,
    };
  }

  private static async updateNote(payload: any, user: string) {
    const { id, ...updateData } = payload;

    const existingNote = await Note.findOne({ _id: id, user });
    if (!existingNote) throw new Error("Note not found");

    // Conflict resolution: If server is newer than incoming payload
    const payloadTime = updateData._lastModified || payload.timestamp || 0;
    if (
      existingNote._lastModified &&
      new Date(existingNote._lastModified).getTime() > payloadTime
    ) {
      throw new ConflictError("Server has newer note version", {
        conflictId: id,
        serverData: existingNote,
        localData: payload,
      });
    }

    const updated = await Note.findOneAndUpdate(
      { _id: id, user },
      { ...updateData, _lastModified: Date.now() },
      { new: true },
    );

    return { data: updated };
  }

  private static async deleteNote(payload: any, user: string) {
    const { id } = payload;

    // Skip deletion if ID is a temp ID (never existed on server)
    if (!isValidObjectId(id)) {
      return { data: null, message: "Temp ID deleted locally only" };
    }

    const result = await Note.findOneAndDelete({ _id: id, user });

    // Don't throw error - it may have been deleted already
    return { data: result || null };
  }

  private static async createGroup(payload: any, user: string) {
    const group = new Group({
      ...payload,
      user,
      _lastModified: Date.now(),
    });

    const saved = await group.save();

    return {
      tempId: payload._id || `temp_${Date.now()}`,
      realId: saved._id.toString(),
      data: saved,
    };
  }

  private static async updateGroup(payload: any, user: string) {
    const { id, ...updateData } = payload;

    const existingGroup = await Group.findOne({ _id: id, user });
    if (!existingGroup) throw new Error("Group not found");

    const payloadTime = updateData._lastModified || payload.timestamp || 0;
    if (
      existingGroup._lastModified &&
      new Date(existingGroup._lastModified).getTime() > payloadTime
    ) {
      throw new ConflictError("Server has newer group version", {
        conflictId: id,
        serverData: existingGroup,
        localData: payload,
      });
    }

    const updated = await Group.findOneAndUpdate(
      { _id: id, user },
      { ...updateData, _lastModified: Date.now() },
      { new: true },
    );

    return { data: updated };
  }

  private static async deleteGroup(payload: any, user: string) {
    const { id } = payload;

    // Skip deletion if ID is a temp ID (never existed on server)
    if (!isValidObjectId(id)) {
      return { data: null, message: "Temp ID deleted locally only" };
    }

    const result = await Group.findOneAndDelete({ _id: id, user });

    // Don't throw error - it may have been deleted already
    return { data: result || null };
  }

  // ===== TIMELINE ACTIONS =====

  private static async createEvent(payload: any, user: string) {
    const event = new Event({
      ...payload,
      userId: user,
      _lastModified: Date.now(),
    });

    const saved = await event.save();

    return {
      tempId: payload._id || `temp_${Date.now()}`,
      realId: saved._id.toString(),
      data: saved,
    };
  }

  private static async updateEvent(payload: any, user: string) {
    const { id, ...updateData } = payload;

    const existingEvent = await Event.findOne({ _id: id, userId: user });
    if (!existingEvent) throw new Error("Event not found");

    const payloadTime = updateData._lastModified || payload.timestamp || 0;
    if (
      existingEvent._lastModified &&
      new Date(existingEvent._lastModified).getTime() > payloadTime
    ) {
      throw new ConflictError("Server has newer event version", {
        conflictId: id,
        serverData: existingEvent,
        localData: payload,
      });
    }

    const updated = await Event.findOneAndUpdate(
      { _id: id, userId: user },
      { ...updateData, _lastModified: Date.now() },
      { new: true },
    );

    return { data: updated };
  }

  private static async deleteEvent(payload: any, user: string) {
    const { id } = payload;

    // Skip deletion if ID is a temp ID (never existed on server)
    if (!isValidObjectId(id)) {
      return { data: null, message: "Temp ID deleted locally only" };
    }

    const result = await Event.findOneAndDelete({ _id: id, userId: user });

    // Delete associated reminders if event was found
    if (result) {
      await Reminder.deleteMany({ eventId: id });
    }

    // Don't throw error - it may have been deleted already
    return { data: result || null };
  }

  private static async createReminder(payload: any, user: string) {
    const reminder = new Reminder({
      ...payload,
      userId: user,
      _lastModified: Date.now(),
    });

    const saved = await reminder.save();

    return {
      tempId: payload._id || `temp_${Date.now()}`,
      realId: saved._id.toString(),
      data: saved,
    };
  }

  private static async updateReminder(payload: any, user: string) {
    const { id, ...updateData } = payload;

    const existingReminder = await Reminder.findOne({ _id: id, userId: user });
    if (!existingReminder) throw new Error("Reminder not found");

    const payloadTime = updateData._lastModified || payload.timestamp || 0;
    if (
      existingReminder._lastModified &&
      new Date(existingReminder._lastModified).getTime() > payloadTime
    ) {
      throw new ConflictError("Server has newer reminder version", {
        conflictId: id,
        serverData: existingReminder,
        localData: payload,
      });
    }

    const updated = await Reminder.findOneAndUpdate(
      { _id: id, userId: user },
      { ...updateData, _lastModified: Date.now() },
      { new: true },
    );

    return { data: updated };
  }

  private static async deleteReminder(payload: any, user: string) {
    const { id } = payload;

    // Skip deletion if ID is a temp ID (never existed on server)
    if (!isValidObjectId(id)) {
      return { data: null, message: "Temp ID deleted locally only" };
    }

    const result = await Reminder.findOneAndDelete({ _id: id, userId: user });

    // Don't throw error - it may have been deleted already
    return { data: result || null };
  }
}

export default SyncController;
