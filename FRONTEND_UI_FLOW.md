# Frontend UI Flow Documentation

## 📱 Application Overview

**App Name:** SHINKAI - Secure Administrative Gateway  
**Platform:** React Native (Mobile App)  
**Theme:** Dark Mode with Accent Colors  
**Architecture:** Tab Navigation + Drawer Navigation

---

## 🔄 Navigation Structure

```
App Entry Point
│
├─ Unauthenticated State
│  └─ LOGIN SCREEN
│     └─ Google Sign-In Button
│
└─ Authenticated State (Drawer + Tabs)
   ├─ DRAWER SIDEBAR (Custom)
   │  ├─ User Profile Header
   │  │  ├─ Avatar
   │  │  ├─ Name
   │  │  ├─ Email
   │  │  └─ Role Badge
   │  ├─ Navigation Items
   │  └─ Logout Button ("Terminate Session")
   │
   └─ BOTTOM TAB NAVIGATOR (5 Tabs)
      ├─ Notes (StickyNote Icon)
      ├─ Expense (CreditCard Icon)
      ├─ Timeline (History Icon)
      ├─ Profile (User Icon)
      └─ Settings (Settings Icon)
```

---

## 📄 Page Details

### 1. **LOGIN SCREEN** 🔐
**Route:** Initial Route (No Auth)

**Components:**
- Hero Section with Logo & Title
- "SHINKAI" - Main Title
- "Secure Administrative Gateway" - Subtitle
- Google Sign-In Button
- Security Badge ("End-to-End Cryptography Enabled")
- Footer: "AUTHORIZED ACCESS ONLY"

**Functionality:**
- Google OAuth Authentication
- Loading State during sign-in
- Error handling
- Theme-aware UI (Dark Mode)

**Visual Design:**
- Glow effect (purple accent, 10% opacity)
- Monospace fonts for technical feel
- Minimalist layout
- Status bar: light-content

---

### 2. **NOTES SCREEN** 📝
**Route:** Tab Navigation → "Notes"  
**Icon:** StickyNote

**Main Component:** `NoteList.tsx`

**Sub-Features:**

#### Dashboard View
- Shows all ungrouped notes
- Shows all note groups/folders
- Unsorted notes section

#### Folder View
- Click on folder to open
- Shows notes in that folder
- Back button to return to dashboard

#### Secret Notes Mode 🔒
- Long-press title to toggle secret mode
- Biometric authentication required (Face ID / Fingerprint)
- Fallback: PIN option if no biometrics
- Red styling when in secret mode
- Filters to show only secret notes/folders

#### Create Actions
- **FAB (Floating Action Button):**
  - Press to create new note
  - Changes color based on secret mode
  - Red (#EF4444) in secret mode
  - Accent color in normal mode

- **Create Folder Button** (Folder+ Icon)
  - Modal dialog for folder name input
  - Create button with accent color
  - Cancel button

#### Note List Operations
- **View Note:** Tap note card to open editor
- **Edit Note:** Changes update in real-time
- **Delete Note:** Long-press or delete from editor
- **Pin Note:** Pin/unpin from editor
- **Group Notes:** Move notes to folders

#### Filtering
- **By Type:** Normal vs Secret (toggle)
- **By Location:** Dashboard (ungrouped) vs Folder (grouped)
- **By Status:** Pinned notes appear first

#### Offline Support
- Queue-based sync when offline
- Optimistic updates
- "Offline Mode" indicator when disconnected
- Manual sync button

#### Note Editor Components

**NoteEditor Modal:**
- Title input (max 100 chars)
- Content input (multiline)
- Pin toggle button
- Delete button (only for existing notes)
- Save button (with loading state)
- Date/time display

**NoteCard Component:**
- Note title
- Note preview (truncated content)
- Pinned indicator
- Color dot
- Secret indicator (lock icon)

**GroupFolder Component:**
- Folder icon
- Folder name
- Note count
- Color indicator
- Press to open folder
- Long-press to delete

---

### 3. **EXPENSE SCREEN** 💳
**Route:** Tab Navigation → "Expense"  
**Icon:** CreditCard

**Status:** Placeholder/Under Development

**Current UI:**
- Centered title: "EXPENSE"
- Icon: CreditCard
- Glow effect

**Planned Features:**
- Expense tracking
- Budget management
- Transaction history

---

### 4. **TIMELINE SCREEN** ⏱️
**Route:** Tab Navigation → "Timeline"  
**Icon:** History

**Status:** Placeholder/Under Development

**Current UI:**
- Centered title: "TIMELINE"
- Icon: History
- Glow effect

**Planned Features:**
- Activity timeline
- Event history
- Chronological view

---

### 5. **PROFILE SCREEN** 👤
**Route:** Tab Navigation → "Profile"  
**Icon:** User

**Components:**
- User Avatar (from Firebase or Icon fallback)
- User Name (uppercase)
- Decorative bar (accent color)
- User Email
- Glow effect

**Functionality:**
- Displays logged-in user info
- Avatar from Google account
- Read-only view

---

### 6. **SETTINGS SCREEN** ⚙️
**Route:** Tab Navigation → "Settings"  
**Icon:** Settings

**Status:** Placeholder/Under Development

**Current UI:**
- Title: "SETTINGS"
- Icon: Settings
- Glow effect

**Planned Features:**
- Theme customization
- Notification settings
- Privacy settings
- Account settings

---

### 7. **DRAWER SIDEBAR** (Navigation Drawer)
**Accessible:** Menu button in header (accessible from any screen)

**Components:**

**Header Section:**
- Avatar Container (80x80, accent border)
  - User's Google avatar image
  - Fallback to User icon
- User Name (bold, uppercase)
- User Email (secondary color)
- Role Badge (small pill with role)

**Menu Items:**
- Notes
- Expense
- Timeline
- Profile
- Settings
- (Custom drawer items)

**Footer Section:**
- Logout Button
  - Icon: LogOut (red color)
  - Text: "Terminate Session"
  - Triggers sign-out

---

## 🎨 Design System

### Colors
```typescript
// Theme Colors
Primary Background: #050505 (Almost black)
Accent: #7C3AED (Purple, customizable)
Text Primary: White
Text Secondary: rgba(255,255,255,0.3) - Dim white
Secret Mode: #EF4444 (Red)
Borders: rgba(255,255,255,0.05) - Faint white
```

### Typography
- **Title:** fontSize: 28, fontWeight: 900, letterSpacing: -0.5
- **Subtitle:** fontSize: 12, opacity: 0.6
- **Monospace:** fontFamily: 'monospace' (for technical text)
- **Section Title:** fontSize: 10, fontWeight: bold, letterSpacing: 1.5

### Components
- **Button:** Rounded corners (12), padding (16,16)
- **Input:** Rounded (12), transparent background
- **Modal:** Dark background, centered, fade animation
- **FAB:** 64x64, borderRadius: 32, elevation: 8

### Animations
- **Tab Navigation:** Smooth transition
- **Modal:** Slide animation (vertical)
- **Drawer:** Slide animation (horizontal)
- **Glow Effect:** Positioned absolute, opacity: 0.1

---

## 🔐 Authentication Flow

```
1. App Starts
   ↓
2. Check Auth State (useAuthStore)
   ├─ If No Token → Show LOGIN SCREEN
   └─ If Token Exists → Show SPLASH SCREEN (loading)
   
3. Splash Screen
   ├─ Validates token
   ├─ Fetches user data
   └─ Navigates to Main App
   
4. User Presses "Continue with Google"
   ├─ Opens Google Sign-In
   ├─ Gets ID Token
   ├─ Backend validates token
   ├─ Backend issues JWT
   └─ Store JWT in auth store
   
5. Authenticated User Sees Drawer + Tabs
   ├─ Can access all screens
   └─ Can logout from sidebar
```

---

## 📊 State Management

**Zustand Stores:**

### `authStore`
- `user` - Current user data
- `token` - JWT token
- `isAuthenticated` - Boolean
- `setAuth()` - Set user + token
- `clearAuth()` - Logout
- `updateToken()` - Refresh token

### `themeStore`
- `accentColor` - Selected accent
- `colors` - Color palette
- `toggleTheme()` - Switch theme
- `setAccent()` - Change accent color

### `offlineStore`
- `isOnline` - Connection status
- `actionQueue` - Pending actions
- `addToQueue()` - Queue action
- `removeFromQueue()` - Dequeue
- `idMapping` - Temp ID → Real ID mapping

### `notesStore`
- `notes` - Array of notes
- `groups` - Array of folders
- `isLoading` - Loading state
- `fetchNotes()` - Get notes
- `fetchGroups()` - Get folders
- `addNote()` - Create note
- `editNote()` - Update note
- `removeNote()` - Delete note
- `addGroup()` - Create folder
- `removeGroup()` - Delete folder
- `getNotesByGroup()` - Filter notes

---

## 🔄 Sync & Offline Flow

### Online Mode
1. User creates/edits/deletes note
2. Optimistic update (immediate UI change)
3. Background API call
4. If successful → Complete
5. If fails → Add to queue

### Offline Mode
1. User creates/edits/deletes note
2. Optimistic update (immediate UI change)
3. Action added to offline queue (persisted)
4. "Offline Mode" indicator shown
5. When online again → Queue processes
6. Sync service executes queued actions
7. IDs mapped from temp → real

### Secret Notes Sync
- Secret flag: `isSecret: boolean`
- Sent with all note/folder operations
- Backend stores secret status
- Frontend filters by secret mode
- Only shows notes matching current mode

---

## 📱 Screen Dimensions & Layouts

### Layout Hierarchy
```
SafeAreaView (edges: top, bottom)
├─ Header (flex-row, space-between)
│  ├─ Title + Back Button
│  └─ Action Icons
├─ ScrollView (flex: 1)
│  ├─ Sections
│  │  ├─ Folders/Groups
│  │  └─ Notes List
│  └─ Empty State (if no items)
└─ FAB (position: absolute, bottom-right)
```

### Spacing
- Padding: 20-24px (horizontal)
- Gap: 12-16px (between elements)
- Margin Bottom: 100px (for FAB overlap)

---

## 🎯 User Flows by Action

### Create a Note
```
1. Tap FAB
2. NoteEditor modal opens
3. Type title + content
4. Tap "Save"
5. Note added to list (optimistic)
6. Background sync to server
```

### Create a Secret Folder
```
1. Long-press title to enter Secret Mode
2. Biometric authentication
3. Tap Folder+ button
4. Enter folder name
5. Create button (red in secret mode)
6. Folder appears only in Secret Mode
```

### Move Note to Folder
```
1. Open Note in Editor
2. Select folder from dropdown
3. Save changes
4. Note moved (both views sync)
5. If offline → queued for sync
```

### Delete & Recover
```
1. Long-press note → Delete option
2. Or open note → Trash icon → Delete
3. Note removed from UI
4. Background deletion request sent
5. If offline → queued for deletion
```

### Switch Accent Color
```
1. Tap Settings tab
2. Choose from color palette
3. App theme updates (all screens)
4. Preference saved to store
```

---

## 🚀 Performance Considerations

1. **Optimistic Updates:** UI updates before network confirmation
2. **Lazy Loading:** Notes/groups fetched on demand
3. **Memoization:** Components memoized to prevent re-renders
4. **Queue Batching:** Sync service processes multiple actions
5. **Pagination:** Large lists paginated (if needed)

---

## 🐛 Error Handling

- **Auth Errors:** Redirect to login
- **Network Errors:** Show "Offline Mode" indicator
- **Sync Errors:** Retry mechanism with backoff
- **Validation Errors:** Show user-friendly messages
- **Timeout:** Requeue action for retry

---

## 📋 Summary Table

| Screen | Icon | Purpose | Status |
|--------|------|---------|--------|
| Login | N/A | Authentication | ✅ Complete |
| Notes | StickyNote | Note taking & organization | ✅ Complete |
| Expense | CreditCard | Budget tracking | 🔨 In Progress |
| Timeline | History | Activity timeline | 🔨 In Progress |
| Profile | User | User profile info | ✅ Complete |
| Settings | Settings | App configuration | 🔨 In Progress |
| Drawer | Menu | Navigation & logout | ✅ Complete |

---

## 🔗 Key Files

```
frontend/src/
├─ navigation/
│  ├─ RootNavigator.tsx (Main navigation structure)
│  └─ CustomSidebar.tsx (Drawer sidebar)
├─ ui/screens/
│  ├─ LoginScreen.tsx
│  ├─ NotesScreen.tsx
│  ├─ ExpenseScreen.tsx
│  ├─ TimelineScreen.tsx
│  ├─ ProfileScreen.tsx
│  └─ SettingsScreen.tsx
├─ modules/notes/
│  ├─ components/
│  │  ├─ NoteList.tsx (Main notes page)
│  │  ├─ NoteEditor.tsx (Edit modal)
│  │  ├─ NoteCard.tsx (List item)
│  │  ├─ GroupFolder.tsx (Folder item)
│  │  └─ GroupFilter.tsx (Filter UI)
│  ├─ state/notes.store.ts (State management)
│  └─ services/notes.service.ts (API calls)
├─ services/
│  ├─ api.service.ts (HTTP client)
│  ├─ auth.service.ts (Authentication)
│  ├─ sync.service.ts (Offline sync)
│  └─ backup.service.ts
├─ state/
│  ├─ auth.store.ts
│  ├─ theme.store.ts
│  ├─ offline.store.ts
│  └─ data.store.ts
└─ config/index.ts (API base URL config)
```

---

## 🎓 Development Notes

- Uses **React Navigation v6** for routing
- **Zustand** for state management
- **Firebase** for auth
- **Async Storage** for persistence
- **Lucide Icons** for UI icons
- **TypeScript** for type safety
- **React Native** platform (iOS/Android)

---

**Last Updated:** January 29, 2026  
**App Version:** 1.0.0
