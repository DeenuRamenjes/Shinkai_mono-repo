# Offline-First Sync System Documentation

## Overview

The all-in-one app now implements a comprehensive offline-first sync system that allows users to work seamlessly whether online or offline. All changes are queued locally and automatically synced to the server when connectivity is restored.

## Architecture

### Frontend Components

#### 1. **Offline Store** (`frontend/src/state/offline.store.ts`)
Zustand-based store managing offline state and action queue.

**Key Features:**
- `actionQueue`: Persisted queue of pending operations
- `isOnline`: Current connectivity status
- `idMapping`: Maps temporary IDs to real server IDs
- `pendingCount`: Number of queued actions
- `lastSyncTime`: Timestamp of last successful sync

**Action Types:**
```typescript
'CREATE_NOTE' | 'UPDATE_NOTE' | 'DELETE_NOTE' |
'CREATE_GROUP' | 'UPDATE_GROUP' | 'DELETE_GROUP' |
'CREATE_EVENT' | 'UPDATE_EVENT' | 'DELETE_EVENT' |
'CREATE_REMINDER' | 'UPDATE_REMINDER' | 'DELETE_REMINDER'
```

#### 2. **Sync Service** (`frontend/src/services/sync.service.ts`)
Manages network detection, queue processing, and server synchronization.

**Key Methods:**
- `init()`: Initializes NetInfo listener and health checks
- `checkHealth()`: Periodically verifies server connectivity (every 30s)
- `processQueue()`: Processes all queued actions when online
- `batchSync()`: Sends multiple actions in a single request
- `executeAction()`: Executes individual offline actions

**Network Detection:**
- Uses `react-native-community/netinfo` for continuous monitoring
- Triggers automatic sync when connectivity is restored
- Health checks run every 30 seconds

#### 3. **Sync Status UI** (`frontend/src/components/SyncStatus.tsx`)
Visual indicator showing sync status and pending changes count.

**Display Information:**
- Online/Offline status with icon
- Pending changes count
- Last sync timestamp
- Color-coded status (green=synced, amber=offline)

### Backend Components

#### 1. **Sync Controller** (`backend/src/modules/sync/sync.controller.ts`)
Handles batch sync requests and processes offline actions.

**Endpoints:**
- `POST /api/sync/batch`: Process batch of offline actions
- `POST /api/sync/timeline`: Sync timeline events and reminders
- `GET /api/sync/status`: Get sync status and statistics
- `GET /api/sync/health`: Health check endpoint

**Features:**
- Batch processing for efficiency
- ID mapping (temp → real) for optimistic updates
- Conflict detection and resolution
- Error handling and logging

#### 2. **Sync Routes** (`backend/src/modules/sync/sync.routes.ts`)
Express routes for all sync operations.

## Implementation Patterns

### Frontend: Adding Offline Support to a Feature

1. **Optimistic Update Pattern:**
```typescript
const createNote = async (data: any) => {
  // 1. Generate temporary ID
  const tempId = `temp_${Date.now()}_${Math.random()}`;
  
  // 2. Optimistic UI update
  const tempNote = { ...data, _id: tempId };
  setNotes([...notes, tempNote]);
  
  // 3. Queue for sync
  useOfflineStore.getState().addToQueue({
    type: 'CREATE_NOTE',
    payload: { ...data, _id: tempId },
  });
  
  // 4. If online, sync immediately
  if (isOnline) {
    syncService.processQueue();
  }
};
```

2. **ID Mapping Pattern:**
When a temp ID gets replaced with a real server ID, the store updates all references:
```typescript
// Server returns real ID
const { _id: realId } = response.data;

// Store maps temp → real
useOfflineStore.getState().addIdMapping(tempId, realId);

// All future actions using this ID will reference the real one
```

3. **Error Handling Pattern:**
```typescript
try {
  await syncService.processQueue();
} catch (error) {
  if (isUnrecoverable(error)) {
    // Bad payload, invalid ID, etc. - remove from queue
    removeFromQueue(actionId);
  } else {
    // Network error - keep in queue, retry later
    updateActionRetry(actionId, error.message);
  }
}
```

### Backend: Processing Sync Requests

1. **Batch Processing:**
```typescript
async batchSync(actions: OfflineAction[]) {
  const results = { successful: [], failed: [], conflicts: [] };
  
  for (const action of actions) {
    try {
      const result = await executeAction(action);
      results.successful.push(result);
    } catch (error) {
      results.failed.push({
        actionId: action.id,
        error: error.message,
      });
    }
  }
  
  return results;
}
```

2. **Action Execution:**
```typescript
async executeAction(action: OfflineAction) {
  switch (action.type) {
    case 'CREATE_NOTE':
      const note = new Note(action.payload);
      const saved = await note.save();
      
      return {
        tempId: action.payload._id,
        realId: saved._id.toString(),
        data: saved,
      };
      
    case 'UPDATE_NOTE':
      return await Note.findByIdAndUpdate(
        action.payload.id,
        { ...action.payload, _lastModified: Date.now() },
        { new: true }
      );
      
    // ... similar for other types
  }
}
```

## State Management

### Frontend State Persistence

All state is persisted to AsyncStorage using Zustand's persist middleware:

```typescript
useOfflineStore = create()(
  persist(
    (set, get) => ({
      // ... store definition
    }),
    {
      name: 'offline-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

**Persisted Data:**
- Action queue with all pending operations
- ID mapping cache
- Last sync timestamp
- Online/offline status

### Backend State

Backend stores timestamps on all documents:
- `_lastModified`: Tracks last modification time
- `userId`: Ensures user isolation
- Server maintains authoritative state

## Conflict Resolution

### Detection
Conflicts occur when:
- Same document modified on multiple devices
- Offline changes conflict with server changes
- Concurrent updates to same field

### Resolution Strategy
**Current Implementation:** Server-side last-write-wins
- Server timestamp takes precedence
- Client gets updated data on next sync
- Can be enhanced with user prompts for critical conflicts

**Future Enhancements:**
- Three-way merge for text documents
- Field-level conflict detection
- User prompts for important conflicts
- Automatic merge for non-conflicting changes

## Error Handling

### Unrecoverable Errors (Remove from Queue)
- **Cast errors**: Invalid ID format
- **Not found errors**: Document was deleted
- **Validation errors**: Invalid data
- **HTTP 400/404**: Bad request or resource not found

### Recoverable Errors (Retry Later)
- **Network errors**: Connection refused
- **Timeout errors**: Request timeout
- **HTTP 503**: Service unavailable
- **DNS errors**: Cannot resolve server

### Retry Strategy
Currently: Retry when next online
Future: Exponential backoff with jitter

## Monitoring & Logging

### Frontend Logging
```
[Sync] 🔄 Starting sync for 5 actions.
[Sync] ✅ Successfully synced CREATE_NOTE
[Sync] Fetching fresh data from server...
[Sync] ✅ Sync completed successfully
```

### Backend Logging
```
[Sync] Processing 5 actions for device: device_xxx
[Sync] Batch completed: 4 successful, 1 failed
```

### Sync Status Metrics
- Pending actions count
- Last sync time
- Online/offline status
- Action success/failure rate

## Integration Checklist

- [x] Offline store with queue and ID mapping
- [x] Sync service with network detection
- [x] Batch sync endpoint
- [x] Timeline sync endpoint
- [x] Sync status UI component
- [ ] Integrate SyncStatus into main navigation
- [ ] Add offline indicators to all CRUD operations
- [ ] Implement exponential backoff retry
- [ ] Add sync analytics dashboard
- [ ] Implement WebSocket for real-time sync
- [ ] Add data deduplication
- [ ] Implement advanced conflict resolution

## Usage Examples

### Basic Note Creation (Offline-First)
```typescript
const addNote = async () => {
  const tempId = `temp_${Date.now()}`;
  
  // Optimistic update
  setNotes([...notes, { 
    _id: tempId, 
    title, 
    content 
  }]);
  
  // Queue for sync
  useOfflineStore.getState().addToQueue({
    type: 'CREATE_NOTE',
    payload: { _id: tempId, title, content },
  });
  
  // Trigger sync if online
  if (useOfflineStore.getState().isOnline) {
    syncService.processQueue();
  }
};
```

### Manual Sync Trigger
```typescript
const handleManualSync = async () => {
  try {
    await syncService.checkHealth(false); // Check connectivity
    await syncService.processQueue(); // Process queued actions
    showToast('Sync completed');
  } catch (error) {
    showToast('Sync failed - will retry when online');
  }
};
```

### Checking Sync Status
```typescript
const SyncIndicator = () => {
  const isOnline = useOfflineStore((state) => state.isOnline);
  const pending = useOfflineStore((state) => state.pendingCount);
  
  return (
    <View>
      <Text>{isOnline ? '🟢 Online' : '🔴 Offline'}</Text>
      {pending > 0 && <Text>{pending} pending changes</Text>}
    </View>
  );
};
```

## Performance Considerations

1. **Batch Operations**: Multiple actions sent in single request
2. **ID Mapping Cache**: Avoids repeated lookups
3. **Queue Persistence**: No data loss on app crash
4. **Health Checks**: Lightweight checks every 30s
5. **Selective Sync**: Only syncs modified data

## Security Notes

- All sync requests require authentication
- User isolation enforced at backend
- Timestamps prevent tampering
- ID mapping prevents orphaned data
- AsyncStorage encrypted on modern devices

## Troubleshooting

### Queue Not Processing
- Check online status: `useOfflineStore.getState().isOnline`
- Check pending actions: `useOfflineStore.getState().actionQueue`
- Review logs for sync errors

### Orphaned Temp IDs
- ID mapping cache prevents orphans
- Periodic cleanup of unmapped IDs recommended

### Sync Failures
- Check backend health endpoint
- Review unrecoverable vs recoverable errors
- Manual retry via sync service

## Future Enhancements

1. **Real-time Sync**: WebSocket for instant updates
2. **Selective Sync**: Sync only changed data
3. **Compression**: Reduce bandwidth usage
4. **Delta Sync**: Send only changes, not full documents
5. **Analytics**: Track sync success rates
6. **User Notifications**: Notify on important conflicts
7. **Background Sync**: Sync via background tasks
8. **Smart Retry**: Exponential backoff strategy
