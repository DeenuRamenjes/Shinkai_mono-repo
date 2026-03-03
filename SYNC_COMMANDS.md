# Command Reference: Offline-First Sync System

## Console Commands (For Debugging)

### Check Online Status
```javascript
// In browser console or React Native debugger
console.log(
  'Online:', useOfflineStore.getState().isOnline,
  'Pending:', useOfflineStore.getState().pendingCount
);
```

### View Action Queue
```javascript
const queue = useOfflineStore.getState().actionQueue;
console.table(queue);
```

### View ID Mappings
```javascript
const mapping = useOfflineStore.getState().idMapping;
console.log('ID Mappings:', mapping);
```

### Manual Sync Trigger
```javascript
import { syncService } from './services/sync.service';
await syncService.processQueue();
```

### Check Last Sync
```javascript
const lastSync = useOfflineStore.getState().lastSyncTime;
console.log('Last sync:', new Date(lastSync).toLocaleString());
```

### Clear Queue (⚠️ Dangerous!)
```javascript
useOfflineStore.getState().clearQueue();
console.log('Queue cleared');
```

---

## React Native Commands

### Run on Android
```bash
npx react-native run-android
```

### Run on iOS
```bash
npx react-native run-ios
```

### Clear Cache
```bash
npx react-native start --reset-cache
```

### Show Logs
```bash
npx react-native log-android
npx react-native log-ios
```

---

## Backend Commands

### Start Development Server
```bash
cd backend
npm run dev
```

### Build TypeScript
```bash
cd backend
npm run build
```

### Run Production
```bash
cd backend
npm start
```

### Check Sync Endpoint
```bash
curl http://localhost:8000/api/sync/health
```

---

## Network Simulation (Development)

### Disable Network (Chrome DevTools)
1. Open DevTools (F12)
2. Go to Network tab
3. Click throttling dropdown (top-right)
4. Select "Offline"

### Simulate Slow Network
1. DevTools → Network tab
2. Click throttling dropdown
3. Select "Slow 3G" or "Fast 3G"

### Monitor Sync Requests
1. DevTools → Network tab
2. Filter by "/sync/"
3. Watch batch sync requests

---

## Logging Commands

### Enable Detailed Logging
```javascript
// In App.tsx or early in app lifecycle
localStorage.setItem('debug', 'sync:*');
```

### View All Sync Logs
```bash
# In terminal while app running
grep "\[Sync\]" <app-logs>
```

### Clear App Storage
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
await AsyncStorage.clear();
```

---

## Database Commands

### Check User's Notes in MongoDB
```bash
# In MongoDB shell
db.notes.find({ userId: ObjectId("...") }).pretty()
```

### View Last Modified
```bash
db.notes.find({}, { _lastModified: 1 }).sort({ _lastModified: -1 }).limit(10)
```

### Check Sync Metadata
```bash
# In browser console/debugger
AsyncStorage.getItem('sync_metadata').then(data => console.log(JSON.parse(data)));
```

---

## Integration Commands

### Generate Temp ID
```javascript
const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
```

### Add Action to Queue
```javascript
useOfflineStore.getState().addToQueue({
  type: 'CREATE_NOTE',
  payload: { title: 'Test', content: 'Test content' },
});
```

### Map Temp to Real ID
```javascript
useOfflineStore.getState().addIdMapping(tempId, realId);
```

---

## Testing Commands

### Test Offline Create
```javascript
// 1. Disable network
// 2. Create note
const tempId = await useOfflineNotes().createNote({
  title: 'Test',
  content: 'Offline'
});
console.log('Created with tempId:', tempId);

// 3. Check queue
console.log('Queue:', useOfflineStore.getState().actionQueue);

// 4. Enable network
// 5. Watch for sync
```

### Test Error Handling
```javascript
// 1. Create with invalid data
const queue = useOfflineStore.getState().actionQueue;
// 2. Check error field
console.log('Action errors:', queue.map(a => a.error));
```

### Test Batch Sync
```javascript
// 1. Create multiple items offline
for (let i = 0; i < 5; i++) {
  await useOfflineNotes().createNote({ title: `Note ${i}` });
}

// 2. Check queue has 5 items
console.log('Queue length:', useOfflineStore.getState().actionQueue.length);

// 3. Enable network and sync
await syncService.processQueue();

// 4. Verify all synced
console.log('Remaining queue:', useOfflineStore.getState().actionQueue.length);
```

---

## Performance Monitoring

### Measure Sync Time
```javascript
const start = performance.now();
await syncService.processQueue();
const duration = performance.now() - start;
console.log(`Sync took ${duration}ms`);
```

### Monitor Memory
```javascript
// React Native
import { Platform } from 'react-native';
if (Platform.OS === 'android') {
  console.log('Heap size:', require('react-native/Libraries/Utilities/MemoryUtils').getTotalMemory());
}
```

### Check Queue Size
```javascript
const queue = useOfflineStore.getState().actionQueue;
console.log(`Queue size: ${JSON.stringify(queue).length} bytes`);
```

---

## Debugging HTTP Requests

### Log All Sync Requests
```javascript
// Add to sync.service.ts
console.log('[Sync] Request:', {
  method: 'POST',
  url: '/api/sync/batch',
  actions: actions.length,
  payload: syncPayload,
});
```

### Inspect API Response
```javascript
// In sync.service.ts batchSync()
const response = await client.post('/api/sync/batch', syncPayload);
console.log('[Sync] Response:', response.data);
```

### Monitor Network Tab
```javascript
// Chrome/Firefox DevTools
// Network tab → Filter: "batch"
// Click request → Response tab to see details
```

---

## Database Validation

### Verify _lastModified Added
```javascript
db.notes.findOne({ }, { _lastModified: 1 })
// Should return: { _id: ObjectId(...), _lastModified: ISODate(...) }
```

### Check userId Index
```javascript
db.notes.getIndexes()
// Should show index on userId
```

### Validate Sync Data
```bash
# Check that synced data matches
curl -H "Authorization: Bearer $TOKEN" http://localhost:8000/api/sync/status
```

---

## Emergency Commands

### Force Offline Mode
```javascript
useOfflineStore.getState().setOnlineStatus(false);
```

### Force Online Mode
```javascript
useOfflineStore.getState().setOnlineStatus(true);
```

### Remove Specific Action
```javascript
const actionId = useOfflineStore.getState().actionQueue[0].id;
useOfflineStore.getState().removeFromQueue(actionId);
```

### Restore from Backup
```javascript
// Restore AsyncStorage from backup
AsyncStorage.setItem('offline-storage', backupData);
```

### Reset Sync State
```javascript
// Complete reset (⚠️ Careful!)
useOfflineStore.getState().clearQueue();
await AsyncStorage.removeItem('offline-storage');
await AsyncStorage.removeItem('sync_metadata');
```

---

## Health Check Commands

### Backend Health
```bash
curl http://localhost:8000/api/sync/health
# Response: { "status": "healthy", "timestamp": 1234567890, "version": "1.0.0" }
```

### Frontend Sync Status
```javascript
const { isOnline, pendingCount, lastSyncTime } = useOfflineStore.getState();
console.log({ isOnline, pendingCount, lastSyncTime });
```

### End-to-End Test
```javascript
// 1. Create item offline
const tempId = await useOfflineNotes().createNote({ title: 'Test' });

// 2. Check it's queued
console.assert(useOfflineStore.getState().actionQueue.length === 1);

// 3. Enable network and sync
useOfflineStore.getState().setOnlineStatus(true);
await syncService.checkHealth(false);
await syncService.processQueue();

// 4. Verify it synced
console.assert(useOfflineStore.getState().actionQueue.length === 0);
console.log('✅ End-to-end test passed');
```

---

## VSCode Debugging

### Set Breakpoint in Sync
```typescript
// In sync.service.ts, click line number to set breakpoint
// Or use debugger statement:
debugger;  // Pauses here when debugging
```

### Run with Debugger
```bash
# Terminal
node --inspect backend/src/app.ts

# Then open chrome://inspect in Chrome
```

### Debug React Native
```bash
# Metro console
# Press 'd' to open debugger
# Or use React Native Debugger app
```

---

## Useful Snippets

### Check and Sync
```javascript
const isOnline = useOfflineStore.getState().isOnline;
const pending = useOfflineStore.getState().pendingCount;

if (!isOnline) {
  console.warn('App offline');
} else if (pending > 0) {
  console.log('Syncing', pending, 'actions...');
  await syncService.processQueue();
} else {
  console.log('Everything synced');
}
```

### Safe Delete
```javascript
const confirmDelete = async (id) => {
  if (confirm('Really delete?')) {
    try {
      await useOfflineNotes().deleteNote(id);
      console.log('Deleted:', id);
    } catch (error) {
      console.error('Delete failed:', error);
    }
  }
};
```

### Watch Store Changes
```javascript
useOfflineStore.subscribe(
  (state) => {
    console.log('Store changed:', {
      isOnline: state.isOnline,
      pending: state.pendingCount,
      queueLength: state.actionQueue.length,
    });
  }
);
```

---

## Common Issues & Commands

### "Queue not processing"
```javascript
// Check online status
console.log('Online:', useOfflineStore.getState().isOnline);

// Force health check
await syncService.checkHealth(false);

// Try manual sync
await syncService.processQueue();
```

### "Temp IDs not mapping"
```javascript
// Check mapping
console.log('Mapping:', useOfflineStore.getState().idMapping);

// Check queue for temp IDs
const tempIds = useOfflineStore.getState().actionQueue
  .map(a => a.id)
  .filter(id => id.startsWith('temp_'));
console.log('Temp IDs in queue:', tempIds);
```

### "Network detection not working"
```javascript
// Manually trigger network change
import NetInfo from '@react-native-community/netinfo';
const state = await NetInfo.fetch();
console.log('Network state:', state);
```

---

## Quick Reference Table

| Task | Command |
|------|---------|
| Check online | `useOfflineStore.getState().isOnline` |
| View queue | `useOfflineStore.getState().actionQueue` |
| Sync now | `await syncService.processQueue()` |
| Clear queue | `useOfflineStore.getState().clearQueue()` |
| Check health | `await syncService.checkHealth(false)` |
| View mappings | `useOfflineStore.getState().idMapping` |
| Last sync | `useOfflineStore.getState().lastSyncTime` |
| Pending count | `useOfflineStore.getState().pendingCount` |

---

**Pro Tip**: Keep console open with `[Sync]` filter active while testing to see all sync logs in real-time.
