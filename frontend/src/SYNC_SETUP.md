/**
 * Sync Initialization Guide
 * 
 * Add this to your App.tsx or main component lifecycle
 */

import { useEffect } from 'react';
import { syncService } from './services/sync.service';
import { useOfflineStore } from './state/offline.store';

export const useSyncInitialization = () => {
    useEffect(() => {
        console.log('[App] Initializing sync service...');
        
        // Initialize sync service
        syncService.init();

        // Optional: Log offline store changes
        const unsubscribe = useOfflineStore.subscribe((state) => {
            console.log('[App] Offline store updated:', {
                isOnline: state.isOnline,
                pendingCount: state.pendingCount,
                queueLength: state.actionQueue.length,
            });
        });

        // Cleanup on unmount
        return () => {
            console.log('[App] Cleaning up sync service...');
            syncService.dispose();
            unsubscribe();
        };
    }, []);
};

/**
 * Usage in App.tsx:
 * 
 * export default function App() {
 *   useSyncInitialization();
 *   
 *   return (
 *     <Navigation />
 *   );
 * }
 */

/**
 * Integration Steps:
 * 
 * 1. INITIALIZE SYNC (App.tsx)
 *    - Call useSyncInitialization() in app root
 *    - Sync service starts listening to network changes
 * 
 * 2. ADD SYNC STATUS UI (Navigation)
 *    - Import SyncStatus component
 *    - Add to navigation header or settings
 *    - Shows online/offline status and pending count
 * 
 * 3. REPLACE CRUD OPERATIONS
 *    - Import useOfflineNotes, useOfflineGroups, etc.
 *    - Replace direct API calls with offline helpers
 *    - Automatically handles queue and optimistic updates
 * 
 * Example:
 * 
 *   import { useOfflineNotes } from '../services/offline.helpers';
 *   
 *   export function NotesScreen() {
 *     const { createNote, deleteNote, isOnline } = useOfflineNotes();
 *     
 *     return (
 *       <Button 
 *         onPress={() => createNote({ title, content })}
 *         disabled={!isOnline}
 *       >
 *         Create Note
 *       </Button>
 *     );
 *   }
 * 
 * 4. BACKEND SETUP
 *    - Import sync routes in app.ts
 *    - Endpoints automatically handle batch sync
 *    - Returns successful/failed/conflict results
 * 
 * 5. DATABASE SCHEMA
 *    - Add _lastModified timestamp to all models
 *    - Ensure userId field for isolation
 *    - Index on userId and _lastModified for query performance
 * 
 * Example Mongoose Schema Update:
 * 
 *   const noteSchema = new Schema({
 *     title: String,
 *     content: String,
 *     userId: { type: Schema.Types.ObjectId, required: true },
 *     _lastModified: { type: Date, default: Date.now },
 *   });
 */
