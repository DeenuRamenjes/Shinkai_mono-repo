# Expense Management System Documentation

## Overview
The Expense Management System is a zero-friction personal finance tracker with:
- 💰 Income, expense, and transfer tracking
- 📊 Real-time analytics and insights
- 💳 Multi-account support
- 📱 Offline-first architecture
- 🔒 Local encryption

---

## Architecture

### Folder Structure
```
frontend/src/modules/expenses/
├── types.ts              # TypeScript interfaces
├── store.ts             # Zustand state management
├── service.ts           # API service
├── navigation/
│   └── ExpenseNavigator.tsx
├── screens/
│   ├── ExpenseDashboard.tsx
│   ├── AddTransactionScreen.tsx
│   ├── TransactionsScreen.tsx
│   ├── CategoriesScreen.tsx
│   ├── AccountsScreen.tsx
│   ├── BudgetsScreen.tsx
│   ├── AnalyticsScreen.tsx
│   ├── BillsScreen.tsx
│   └── SettingsScreen.tsx
└── components/
    ├── TransactionItem.tsx
    ├── CategorySelector.tsx
    ├── NumericKeypad.tsx
    └── Charts.tsx
```

---

## Data Models

### Transaction
```typescript
{
  _id: string;
  userId: string;
  type: 'expense' | 'income' | 'transfer';
  amount: number;
  category: string;
  account: string;
  targetAccount?: string;  // for transfers
  date: string;
  notes?: string;
  attachment?: string;     // bill/receipt URL
  paymentMethod?: PaymentMethod;
  synced: boolean;
}
```

### Category
```typescript
{
  _id: string;
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income' | 'both';
  isDefault: boolean;
}
```

### Account
```typescript
{
  _id: string;
  name: string;
  type: 'cash' | 'bank' | 'card' | 'wallet' | 'upi';
  initialBalance: number;
  currentBalance: number;
  currency: string;
  isDefault: boolean;
}
```

### Budget
```typescript
{
  _id: string;
  type: 'overall' | 'category';
  categoryId?: string;
  limit: number;
  spent: number;
  period: 'monthly' | 'yearly';
  alertThreshold: number; // e.g., 80%
}
```

### Bill
```typescript
{
  _id: string;
  name: string;
  amount: number;
  category: string;
  cycle: 'daily' | 'weekly' | 'monthly' | 'yearly';
  dueDate: number;
  nextDueDate: string;
  isActive: boolean;
  autoAdd: boolean;
}
```

---

## State Management (Zustand)

### Usage
```typescript
import { useExpenseStore } from '@/modules/expenses/store';

function MyComponent() {
  const { 
    transactions, 
    addTransaction,
    calculateAnalytics 
  } = useExpenseStore();

  const handleAddExpense = () => {
    addTransaction({
      type: 'expense',
      amount: 50,
      category: 'Food',
      account: 'Cash',
      date: new Date().toISOString().split('T')[0],
    });
  };

  return (
    // Component JSX
  );
}
```

### Available Methods
- **Transactions**: `addTransaction`, `updateTransaction`, `deleteTransaction`, `getTransactionsByDateRange`, `getTransactionsByCategory`
- **Categories**: `addCategory`, `updateCategory`, `deleteCategory`, `getDefaultCategories`
- **Accounts**: `addAccount`, `updateAccount`, `deleteAccount`, `updateAccountBalance`
- **Budgets**: `addBudget`, `updateBudget`, `deleteBudget`, `calculateBudgetUsage`
- **Bills**: `addBill`, `updateBill`, `deleteBill`
- **Analytics**: `calculateAnalytics`

---

## Key Features

### 1. Dashboard
- **Top Summary**: Total balance, this month income/expense
- **Quick Actions**: Add expense, income, transfer, manage categories
- **Mini Charts**: Expense breakdown, daily trends
- **Recent Transactions**: Last 5 entries with quick access

### 2. Add Transaction (Zero-Friction Entry)
- **≤3 taps**: Numeric keypad → Category → Confirm
- **Auto-suggest**: Last used category preselected
- **Smart fields**: Date auto-filled, notes optional
- **Numeric input**: Built-in calculator

### 3. Transactions Screen
- **Grouped by date**: Chronological view
- **Color-coded**: Red (expense), Green (income), Blue (transfer)
- **Filters**: Date range, category, account, amount
- **Actions**: Tap to edit, swipe to delete, long-press to duplicate

### 4. Analytics
- **Charts**:
  - Pie chart: Expense by category
  - Line chart: Daily spending trend
  - Bar chart: Monthly comparison
- **Insights**:
  - "You spent 18% more on food this month"
  - "Transport exceeded budget by $50"
  - "Highest spending day: Saturday"

### 5. Budgets
- **Types**: Overall or category-specific
- **Periods**: Monthly or yearly
- **Visual**: Progress bars with color states (green/yellow/red)
- **Alerts**: Notifications at threshold (e.g., 80%)

### 6. Bills & Subscriptions
- **Cycles**: Daily, weekly, monthly, yearly
- **Reminders**: Configurable days before due
- **Auto-add**: Automatically create expense on payment
- **History**: Track when bills were paid

---

## Offline-First Architecture

### Local Storage
All data is stored in AsyncStorage and serves as source of truth

### Sync Queue
When online, the app sends queued actions:
1. New transactions
2. Category changes
3. Budget updates
4. Account transfers
5. Bill payments

### Conflict Resolution
- **Last write wins**: If edited both offline and online, local version is sent
- **Deduplication**: Temp IDs replaced with real IDs after sync
- **Rollback**: Failed transactions requeued

---

## Integration with Main App

### Adding to RootNavigator
```typescript
// In navigation/RootNavigator.tsx
import { ExpenseNavigator } from '@/modules/expenses/navigation/ExpenseNavigator';

<Tab.Screen 
  name="Expenses" 
  component={ExpenseNavigator}
  options={{
    tabBarIcon: ({ color, size }) => (
      <Feather name="dollar-sign" size={size} color={color} />
    ),
  }}
/>
```

### Initialize Store on App Launch
```typescript
// In App.tsx
useEffect(() => {
  const initExpenses = async () => {
    const store = useExpenseStore();
    await store.fetchTransactions();
    await store.fetchCategories();
    await store.fetchAccounts();
  };
  
  initExpenses();
}, []);
```

---

## Implementation Phases

### Phase 1: MVP (Current)
✅ Data models and types
✅ Zustand store
✅ API service
✅ Dashboard with summary and quick actions
🔄 Add transaction (numeric keypad)
⏳ Transactions list and filtering

### Phase 2: Core Features
- Categories management
- Accounts and transfers
- Analytics and charts
- Budget management

### Phase 3: Advanced
- Bills and subscriptions
- Recurring transactions
- Advanced analytics
- Backup and sync
- Image attachment for receipts

---

## API Endpoints (Backend Required)

```
POST   /api/expenses/transactions      Create transaction
GET    /api/expenses/transactions      List transactions
PUT    /api/expenses/transactions/:id  Update transaction
DELETE /api/expenses/transactions/:id  Delete transaction

GET    /api/expenses/categories        List categories
POST   /api/expenses/categories        Create category
PUT    /api/expenses/categories/:id    Update category
DELETE /api/expenses/categories/:id    Delete category

GET    /api/expenses/accounts          List accounts
POST   /api/expenses/accounts          Create account
PUT    /api/expenses/accounts/:id      Update account
DELETE /api/expenses/accounts/:id      Delete account

GET    /api/expenses/budgets           List budgets
POST   /api/expenses/budgets           Create budget
PUT    /api/expenses/budgets/:id       Update budget
DELETE /api/expenses/budgets/:id       Delete budget

GET    /api/expenses/bills             List bills
POST   /api/expenses/bills             Create bill
PUT    /api/expenses/bills/:id         Update bill
DELETE /api/expenses/bills/:id         Delete bill

GET    /api/expenses/analytics         Get analytics
GET    /api/expenses/settings          Get settings
PUT    /api/expenses/settings          Update settings
```

---

## Configuration

### Environment Variables
```
EXPENSE_API_BASE_URL=http://localhost:8000/api/expenses
CURRENCY=INR
MONTH_START_DATE=1
```

### Default Categories
```
expense:
  - Food
  - Transport
  - Rent
  - Utilities
  - Shopping
  - Entertainment
  - Health
  - Education
  - Miscellaneous

income:
  - Salary
  - Freelance
  - Investment
  - Gift
  - Other
```

---

## Testing

### Mock Data
```typescript
const mockTransaction: Transaction = {
  _id: '1',
  userId: 'user1',
  type: 'expense',
  amount: 50,
  category: 'Food',
  account: 'Cash',
  date: '2024-01-20',
  notes: 'Lunch',
  synced: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};
```

---

## Troubleshooting

### Transactions not appearing
- Check if transaction date is within view
- Verify account is not filtered out
- Check if transaction.synced is false (pending)

### Budget alerts not showing
- Verify budget is created for the period
- Check if spent amount is calculated correctly
- Ensure alertThreshold is set

### Offline sync failing
- Check network connection
- Verify API endpoint is accessible
- Check auth token validity

---

## Future Enhancements

- 📷 Receipt image capture and OCR
- 🤖 AI-powered expense categorization
- 📈 Forecasting and predictions
- 🎯 Financial goals tracking
- 💳 Credit card integration
- 🏦 Bank account sync
- 📊 Multi-currency support
- 👥 Expense sharing (split bills)

---

## Support

For issues or feature requests, please create an issue in the repository.
