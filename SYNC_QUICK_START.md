# Quick Start: Offline-First Sync System

## Files Overview

### Frontend Files (Created/Updated)
```
✅ frontend/src/services/sync.service.ts       → Complete rewrite
✅ frontend/src/state/offline.store.ts         → Enhanced with retry tracking
✅ frontend/src/components/SyncStatus.tsx      → New UI component
✅ frontend/src/services/offline.helpers.ts    → New integration helpers
✅ frontend/src/SYNC_SETUP.md                  → Setup instructions
```

### Backend Files (Created/Updated)
```
✅ backend/src/modules/sync/sync.controller.ts → New sync logic
✅ backend/src/modules/sync/sync.routes.ts     → New API routes
✅ backend/src/app.ts                          → Routes registered
```

### Documentation
```
📚 SYNC_SYSTEM.md               → Complete architecture docs
📚 IMPLEMENTATION_SUMMARY.md    → Full checklist & details
📚 SYNC_SETUP.md                → Step-by-step integration
```

---

## 5-Minute Integration

### Step 1: Initialize Sync
```typescript
// App.tsx
import { useSyncInitialization } from './services/sync.service';

export default function App() {
  useSyncInitialization();
  return <Navigation />;
}
```

### Step 2: Add UI Indicator
```typescript
// Navigation.tsx
import { SyncStatus } from './components/SyncStatus';

export function Navigation() {
  return (
    <>
      <SyncStatus onManage={() => navigateToSettings()} />
      <NavigationTabs />
    </>
  );
}
```

### Step 3: Use Offline Helpers
```typescript
// Any component
import { useOfflineNotes } from '../services/offline.helpers';

const { createNote } = useOfflineNotes();
await createNote({ title: 'My Note', content: '...' });
```

Done! The app now works offline and syncs automatically.

---

## API Endpoints

```
✅ GET    /api/sync/health       Check server status
✅ POST   /api/sync/batch        Process offline actions
✅ POST   /api/sync/timeline     Sync timeline data
✅ GET    /api/sync/status       Get sync metrics
```

---

## Integration Hooks

### Notes
```typescript
import { useOfflineNotes } from '../services/offline.helpers';

const {
  createNote,    // (data) → tempId
  updateNote,    // (id, updates)
  deleteNote,    // (id)
  isOnline,      // boolean
  pendingCount   // number
} = useOfflineNotes();
```

### Groups
```typescript
import { useOfflineGroups } from '../services/offline.helpers';

const {
  createGroup,   // (data) → tempId
  updateGroup,   // (id, updates)
  deleteGroup    // (id)
} = useOfflineGroups();
```

### Timeline
```typescript
import { useOfflineTimeline } from '../services/offline.helpers';

const {
  addEvent,        // (data) → tempId
  updateEvent,     // (id, updates)
  deleteEvent,     // (id)
  addReminder,     // (data) → tempId
  updateReminder,  // (id, updates)
  deleteReminder   // (id)
} = useOfflineTimeline();
```

---

## State Checking

```typescript
import { useOfflineStore } from '../state/offline.store';

// Online status
const isOnline = useOfflineStore((state) => state.isOnline);

// Pending actions count
const pending = useOfflineStore((state) => state.pendingCount);

// Action queue
const queue = useOfflineStore((state) => state.actionQueue);

// Last sync time
const lastSync = useOfflineStore((state) => state.lastSyncTime);
```

---

## How It Works

### Offline
```
User Action → Optimistic UI Update → Queue Action → Success
```

### Online
```
Action Queued → Network Available → Batch Sync → Server Process
→ ID Mapping → Remove from Queue → Fetch Fresh Data → Done
```

### Continuous
```
Every 30s: Health Check → If Online: Check Queue → Sync if pending
```

---

## Database Schema Update

Add to all models:

```typescript
userId: {
  type: Schema.Types.ObjectId,
  ref: 'User',
  required: true,
  index: true
},

_lastModified: {
  type: Date,
  default: Date.now,
  index: true
}
```

---

## Key Features

✅ Offline queuing with AsyncStorage persistence
✅ Optimistic updates for instant UI feedback  
✅ Automatic sync when online
✅ Batch processing for efficiency
✅ ID mapping for temp→real IDs
✅ Network detection every 30s
✅ Error handling & retry logic
✅ Sync status UI component
✅ Production-ready logging
✅ Conflict resolution ready

---

## Testing Offline

1. **Disable Network**: Settings → Network off
2. **Perform Actions**: Create/update/delete items
3. **Check Queue**: `useOfflineStore.getState().actionQueue`
4. **Enable Network**: Network back on
5. **Verify Sync**: Actions process, UI updates

---

## Debugging

```typescript
// View queue
console.log(useOfflineStore.getState().actionQueue);

// Manual sync
import { syncService } from '../services/sync.service';
await syncService.processQueue();

// Check online
console.log(useOfflineStore.getState().isOnline);
```

---

## Support

- 📖 Full docs: `SYNC_SYSTEM.md`
- 📋 Checklist: `IMPLEMENTATION_SUMMARY.md`
- 🚀 Setup: `SYNC_SETUP.md`
- 🔍 Logs: Console messages starting with `[Sync]`

---

**Status**: ✅ Ready to integrate
**Time to implement**: ~15 minutes
**Breaking changes**: None - backward compatible
