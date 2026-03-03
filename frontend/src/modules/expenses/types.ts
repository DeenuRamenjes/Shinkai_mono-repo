// Transaction Types
export type TransactionType = 'expense' | 'income' | 'transfer';
export type PaymentMethod = 'cash' | 'card' | 'digital' | 'check' | 'other';

export interface Transaction {
    _id: string;
    userId: string;
    type: TransactionType;
    amount: number;
    category: string;
    account: string;
    targetAccount?: string; // for transfers
    date: string;
    notes?: string;
    attachment?: string; // bill/receipt URL
    paymentMethod?: PaymentMethod;
    createdAt: string;
    updatedAt: string;
    synced: boolean;
}

// Category Types
export interface Category {
    _id: string;
    userId: string;
    name: string;
    icon: string;
    color: string;
    type: 'expense' | 'income' | 'both';
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

// Account Types
export type AccountType = 'cash' | 'bank' | 'card' | 'wallet' | 'upi';

export interface Account {
    _id: string;
    userId: string;
    name: string;
    type: AccountType;
    initialBalance: number;
    currentBalance: number;
    currency: string;
    isDefault: boolean;
    color: string;
    createdAt: string;
    updatedAt: string;
}

// Budget Types
export interface Budget {
    _id: string;
    userId: string;
    name: string;
    type: 'overall' | 'category';
    categoryId?: string;
    limit: number;
    spent: number;
    period: 'monthly' | 'yearly';
    startDate: string;
    endDate: string;
    currency: string;
    alertThreshold: number; // percentage (e.g., 80)
    createdAt: string;
    updatedAt: string;
}

// Bill & Subscription Types
export type BillCycle = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Bill {
    _id: string;
    userId: string;
    name: string;
    amount: number;
    category: string;
    account: string;
    cycle: BillCycle;
    dueDate: number; // day of month or day of week
    nextDueDate: string;
    isActive: boolean;
    reminderDays: number;
    autoAdd: boolean; // auto add expense on due date
    lastPaid?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

// Settings
export interface ExpenseSettings {
    userId: string;
    currency: string;
    monthStartDate: number; // 1-31
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    requirePin: boolean;
    autoBackup: boolean;
    lastBackup?: string;
    createdAt: string;
    updatedAt: string;
}

// Analytics
export interface MonthlyStats {
    month: string;
    totalIncome: number;
    totalExpense: number;
    balance: number;
    categoryBreakdown: Record<string, number>;
}

export interface Analytics {
    totalBalance: number;
    thisMonthIncome: number;
    thisMonthExpense: number;
    monthlyStats: MonthlyStats[];
    categoryTrends: Record<string, number[]>; // last 12 months
    topCategories: Array<{ category: string; amount: number; percentage: number }>;
}

// Sync types
export type ExpenseActionType =
    | 'ADD_TRANSACTION'
    | 'UPDATE_TRANSACTION'
    | 'DELETE_TRANSACTION'
    | 'ADD_CATEGORY'
    | 'UPDATE_CATEGORY'
    | 'DELETE_CATEGORY'
    | 'ADD_ACCOUNT'
    | 'UPDATE_ACCOUNT'
    | 'DELETE_ACCOUNT'
    | 'ADD_BUDGET'
    | 'UPDATE_BUDGET'
    | 'DELETE_BUDGET'
    | 'ADD_BILL'
    | 'UPDATE_BILL'
    | 'DELETE_BILL';

export interface ExpenseOfflineAction {
    id: string;
    type: ExpenseActionType;
    payload: any;
    createdAt: string;
    retries: number;
}
