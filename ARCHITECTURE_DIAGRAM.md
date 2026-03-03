# Expense Module - Visual Architecture

## 🎯 User Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                      EXPENSE MODULE                              │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │         TOP TAB NAVIGATION (CustomTabNavigator)         │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │                                                          │   │
│  │  [Transactions]  [Budgets]  [Analytics]  [Bills]        │   │
│  │       ↓              ↓           ↓           ↓          │   │
│  │       └──────────────┼───────────┼───────────┘          │   │
│  │                      │           │                      │   │
│  │   ┌───────────────────────────────────────────────┐    │   │
│  │   │         Four Main Sections                    │    │   │
│  │   ├───────────────────────────────────────────────┤    │   │
│  │   │                                               │    │   │
│  │   │  1. TransactionsSection.tsx                   │    │   │
│  │   │     • Filter by type (all/exp/inc/trans)     │    │   │
│  │   │     • Group by date                          │    │   │
│  │   │     • Color-coded items                      │    │   │
│  │   │     • Notes display                          │    │   │
│  │   │                                               │    │   │
│  │   │  2. BudgetsSection.tsx                        │    │   │
│  │   │     • Progress bars with colors              │    │   │
│  │   │     • Spent/Limit/Remaining stats            │    │   │
│  │   │     • Edit/Delete buttons                    │    │   │
│  │   │     • Add Budget FAB                         │    │   │
│  │   │                                               │    │   │
│  │   │  3. AnalyticsSection.tsx (Merged)            │    │   │
│  │   │     • Summary cards (income/expense/balance) │    │   │
│  │   │     • Top 5 categories breakdown             │    │   │
│  │   │     • 7-day daily trend                      │    │   │
│  │   │     • Monthly analytics                      │    │   │
│  │   │                                               │    │   │
│  │   │  4. BillsSection.tsx                         │    │   │
│  │   │     • Recurring bills tracking               │    │   │
│  │   │     • Due date status indicators             │    │   │
│  │   │     • Edit/Delete management                 │    │   │
│  │   │     • Add Bill FAB                           │    │   │
│  │   │                                               │    │   │
│  │   └───────────────────────────────────────────────┘    │   │
│  │                                                          │   │
│  │   Each Section:                                         │   │
│  │   • SafeAreaView + ScrollView wrapper                   │   │
│  │   • Terminal-style header "// section-name"            │   │
│  │   • Connected to useExpenseStore()                      │   │
│  │   • Emoji icons & monospace fonts                       │   │
│  │   • Color-coded display                                 │   │
│  │   • Empty state handling                                │   │
│  │                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           Modal Stack Screens                           │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │                                                          │   │
│  │  • AddTransactionScreen (modal)                         │   │
│  │  • CategoriesScreen (modal)                             │   │
│  │  • AccountsScreen (modal)                               │   │
│  │  • SettingsScreen (modal)                               │   │
│  │                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📁 File Structure

```
frontend/src/modules/expenses/
│
├── 📄 types.ts
│   └── TypeScript interfaces for all entities
│
├── 📄 store.ts
│   └── Zustand state management + AsyncStorage persistence
│
├── 📄 service.ts
│   └── REST API client with auth
│
├── 📁 navigation/
│   ├── 📄 ExpenseNavigator.tsx
│   │   └── Stack navigator with CustomTabNavigator
│   │       ├── Imports all 4 sections
│   │       ├── Tab order: Transactions, Budgets, Analytics, Bills
│   │       └── Modal screens: AddTransaction, Categories, Accounts, Settings
│   │
│   └── 📄 CustomTabNavigator.tsx
│       └── Pure JavaScript tab navigator (no native dependencies)
│
├── 📁 screens/
│   ├── 📄 ExpenseDashboard.tsx
│   │   └── Main overview dashboard screen
│   │
│   └── 📄 index.tsx
│       └── Exports modal screens:
│           ├── AddTransactionScreen
│           ├── CategoriesScreen
│           ├── AccountsScreen
│           └── SettingsScreen
│
└── 📁 sections/ ← NEW FOLDER
    ├── 📄 TransactionsSection.tsx (220+ lines)
    │   └── Filter by type, group by date, display with colors
    │
    ├── 📄 BudgetsSection.tsx (200+ lines)
    │   └── Progress bars, statistics, edit/delete, add FAB
    │
    ├── 📄 AnalyticsSection.tsx (280+ lines)
    │   └── Summary cards, categories, daily trend, monthly focus
    │
    └── 📄 BillsSection.tsx (260+ lines)
        └── Active bills, due tracking, status, management, add FAB
```

---

## 🔄 Data Flow

```
                    ┌──────────────────────┐
                    │  AsyncStorage        │
                    │  (offline cache)     │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │   Zustand Store      │
                    │  (useExpenseStore)   │
                    ├──────────────────────┤
                    │ • transactions[]     │
                    │ • budgets[]          │
                    │ • bills[]            │
                    │ • categories[]       │
                    │ • accounts[]         │
                    │ • settings           │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  Four Sections       │
                    ├──────────────────────┤
                    │ 1. Transactions      │◄─── Filter
                    │ 2. Budgets           │◄─── Progress Tracking
                    │ 3. Analytics         │◄─── Monthly Stats
                    │ 4. Bills             │◄─── Due Date Alerts
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  User Interface      │
                    │  (Terminal Aesthetic)│
                    ├──────────────────────┤
                    │ • Courier New font   │
                    │ • Color-coded items  │
                    │ • Emoji icons        │
                    │ • Terminal labels    │
                    └──────────────────────┘
```

---

## 🎨 Component Hierarchy

```
ExpenseNavigator (Stack)
│
├── Screen: ExpenseDashboard
│   └── Main dashboard (overview)
│
├── Screen: ExpenseTopTabNavigator
│   └── CustomTabNavigator (4 tabs)
│       │
│       ├── Tab 1: TransactionsSection
│       │   ├── Header: "// transactions"
│       │   ├── Filter dropdown
│       │   ├── Transaction list (grouped by date)
│       │   └── FAB: Add transaction
│       │
│       ├── Tab 2: BudgetsSection
│       │   ├── Header: "// budgets"
│       │   ├── Budget cards with progress
│       │   ├── Action buttons
│       │   └── FAB: Add budget
│       │
│       ├── Tab 3: AnalyticsSection
│       │   ├── Header: "// analytics"
│       │   ├── Summary cards
│       │   ├── Categories section
│       │   └── Daily trend section
│       │
│       └── Tab 4: BillsSection
│           ├── Header: "// bills"
│           ├── Summary statistics
│           ├── Bills list with status
│           └── FAB: Add bill
│
├── Modal: AddTransactionScreen
├── Modal: CategoriesScreen
├── Modal: AccountsScreen
└── Modal: SettingsScreen
```

---

## 🎯 State Management Pattern

```
Action in Section Component
       ↓
useExpenseStore() hook
       ↓
Zustand Store Method
       ↓
Update State in Memory
       ↓
AsyncStorage Persistence
       ↓
UI Re-renders
       ↓
User Sees Updated Data
```

---

## 💾 Storage Architecture

```
AsyncStorage (Mobile Device)
│
└── 'expense-store' (JSON key)
    ├── transactions: [ {...}, {...}, ... ]
    ├── budgets: [ {...}, {...}, ... ]
    ├── bills: [ {...}, {...}, ... ]
    ├── categories: [ {...}, {...}, ... ]
    ├── accounts: [ {...}, {...}, ... ]
    ├── settings: { currency, theme, notifications }
    └── offlineActions: [ {...}, {...}, ... ]
```

---

## 🔌 API Integration (Ready)

```
Each Section Component
       ↓
useExpenseStore() → store methods
       ↓
service.ts → REST API calls
       ↓
Backend Server (Express.js)
       ↓
Database (MongoDB)
```

---

## 🎨 Design System

```
COLORS Constant (Applied Everywhere)
│
├── bg: '#030303'                    ← Pure black background
├── bgLight: 'rgba(255,255,255,0.03)' ← Subtle light overlay
├── border: 'rgba(168,85,247,0.1)'   ← Subtle purple border
├── text: '#ffffff'                  ← White text
├── textMuted: '#9ca3af'             ← Gray text
├── primary: '#a855f7'               ← Purple primary
├── primaryGlow: 'rgba(168,85,247,0.2)' ← Purple highlight
├── expense: '#ef4444'               ← Red for expenses
├── income: '#10b981'                ← Green for income
└── transfer: '#3b82f6'              ← Blue for transfers
```

---

## 📊 Tab Structure Timeline

```
Timeline of Navigation Evolution

PHASE 1: Original (Bottom Tabs with Expo)
├── modules (bottom)
├── expenses (bottom)
├── notes (bottom)
└── admin (bottom)

    ↓ Restructured to Top Tabs

PHASE 2: Top Tabs (with Expo/material-top-tabs)
├── dashboard (top)
├── transactions (top)
├── budgets (top)
├── analytics (top)
└── bills (top)

    ↓ Removed Expo, Pure JS

PHASE 3: Pure React Native (CustomTabNavigator)
├── dashboard (top)
├── transactions (top)
├── budgets (top)
├── analytics (top)
└── bills (top)

    ↓ Reorganized & Consolidated

PHASE 4: Current (Optimized, Merged)
├── transactions (top) ← MOVED FIRST
├── budgets (top)
├── analytics (top) ← MERGED WITH OVERVIEW
└── bills (top)
```

---

## 🚀 Performance

```
Optimization Strategies Implemented
│
├── No Prop Drilling
│   └── All sections access store directly via hook
│
├── Memoization
│   └── useMemo for calculated values
│
├── StyleSheet Optimization
│   └── CSS-in-JS for native optimization
│
├── ScrollView Virtualization
│   └── Ready for large lists
│
├── No External Dependencies
│   └── Pure React Native code
│
└── LocalStorage (AsyncStorage)
    └── Instant load, no network required
```

---

## ✅ Quality Checklist

```
Code Quality
├── ✅ TypeScript throughout
├── ✅ Consistent styling
├── ✅ Terminal aesthetic
├── ✅ Emoji icons
├── ✅ Monospace fonts
└── ✅ Modular architecture

Functionality
├── ✅ Filter & grouping
├── ✅ Progress tracking
├── ✅ Analytics calculations
├── ✅ Status indicators
├── ✅ Empty states
└── ✅ FAB actions

Performance
├── ✅ No Expo overhead
├── ✅ Optimized renders
├── ✅ AsyncStorage persistence
├── ✅ Efficient state
└── ✅ Smooth scrolling
```

---

**Architecture Diagram Generated for Expense Module Sections**
