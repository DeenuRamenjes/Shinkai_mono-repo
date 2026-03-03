import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    Transaction,
    Category,
    Account,
    Budget,
    Bill,
    ExpenseSettings,
    Analytics,
    MonthlyStats,
} from './types';

interface ExpenseStore {
    // State
    transactions: Transaction[];
    categories: Category[];
    accounts: Account[];
    budgets: Budget[];
    bills: Bill[];
    settings: ExpenseSettings | null;
    analytics: Analytics | null;

    // Transaction actions
    addTransaction: (transaction: Omit<Transaction, '_id' | 'createdAt' | 'updatedAt' | 'synced'>) => void;
    updateTransaction: (id: string, data: Partial<Transaction>) => void;
    deleteTransaction: (id: string) => void;
    fetchTransactions: () => Promise<void>;
    getTransactionsByDateRange: (startDate: string, endDate: string) => Transaction[];
    getTransactionsByCategory: (categoryId: string) => Transaction[];
    getTransactionsByAccount: (accountId: string) => Transaction[];

    // Category actions
    addCategory: (category: Omit<Category, '_id' | 'createdAt' | 'updatedAt'>) => void;
    updateCategory: (id: string, data: Partial<Category>) => void;
    deleteCategory: (id: string) => void;
    fetchCategories: () => Promise<void>;
    getDefaultCategories: () => Category[];

    // Account actions
    addAccount: (account: Omit<Account, '_id' | 'createdAt' | 'updatedAt'>) => void;
    updateAccount: (id: string, data: Partial<Account>) => void;
    deleteAccount: (id: string) => void;
    fetchAccounts: () => Promise<void>;
    updateAccountBalance: (accountId: string, amount: number) => void;

    // Budget actions
    addBudget: (budget: Omit<Budget, '_id' | 'createdAt' | 'updatedAt'>) => void;
    updateBudget: (id: string, data: Partial<Budget>) => void;
    deleteBudget: (id: string) => void;
    fetchBudgets: () => Promise<void>;
    calculateBudgetUsage: (budgetId: string) => number;

    // Bill actions
    addBill: (bill: Omit<Bill, '_id' | 'createdAt' | 'updatedAt'>) => void;
    updateBill: (id: string, data: Partial<Bill>) => void;
    deleteBill: (id: string) => void;
    fetchBills: () => Promise<void>;

    // Settings actions
    updateSettings: (settings: Partial<ExpenseSettings>) => void;
    fetchSettings: () => Promise<void>;

    // Analytics
    calculateAnalytics: () => Analytics;
    getMonthlyStats: (month: string) => MonthlyStats | undefined;

    // Utility
    clear: () => void;
}

export const useExpenseStore = create<ExpenseStore>()(
    persist(
        (set, get) => ({
            // Initial state
            transactions: [],
            categories: [],
            accounts: [],
            budgets: [],
            bills: [],
            settings: null,
            analytics: null,

            // Transaction actions
            addTransaction: (transaction) => {
                const newTransaction: Transaction = {
                    ...transaction,
                    _id: `temp-${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    synced: false,
                };

                set((state) => ({
                    transactions: [...state.transactions, newTransaction],
                }));

                // Update account balance
                const state = get();
                if (transaction.type === 'expense') {
                    get().updateAccountBalance(transaction.account, -transaction.amount);
                } else if (transaction.type === 'income') {
                    get().updateAccountBalance(transaction.account, transaction.amount);
                } else if (transaction.type === 'transfer' && transaction.targetAccount) {
                    get().updateAccountBalance(transaction.account, -transaction.amount);
                    get().updateAccountBalance(transaction.targetAccount, transaction.amount);
                }
            },

            updateTransaction: (id, data) => {
                set((state) => ({
                    transactions: state.transactions.map((t) =>
                        t._id === id
                            ? {
                                  ...t,
                                  ...data,
                                  updatedAt: new Date().toISOString(),
                                  synced: false,
                              }
                            : t
                    ),
                }));
            },

            deleteTransaction: (id) => {
                set((state) => ({
                    transactions: state.transactions.filter((t) => t._id !== id),
                }));
            },

            fetchTransactions: async () => {
                // Placeholder - will be implemented with API service
                try {
                    // const data = await expenseService.getTransactions();
                    // set({ transactions: data });
                } catch (error) {
                    console.error('Error fetching transactions:', error);
                }
            },

            getTransactionsByDateRange: (startDate, endDate) => {
                const { transactions } = get();
                return transactions.filter(
                    (t) => t.date >= startDate && t.date <= endDate
                );
            },

            getTransactionsByCategory: (categoryId) => {
                return get().transactions.filter((t) => t.category === categoryId);
            },

            getTransactionsByAccount: (accountId) => {
                return get().transactions.filter(
                    (t) => t.account === accountId || t.targetAccount === accountId
                );
            },

            // Category actions
            addCategory: (category) => {
                const newCategory: Category = {
                    ...category,
                    _id: `cat-${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };

                set((state) => ({
                    categories: [...state.categories, newCategory],
                }));
            },

            updateCategory: (id, data) => {
                set((state) => ({
                    categories: state.categories.map((c) =>
                        c._id === id
                            ? {
                                  ...c,
                                  ...data,
                                  updatedAt: new Date().toISOString(),
                              }
                            : c
                    ),
                }));
            },

            deleteCategory: (id) => {
                set((state) => ({
                    categories: state.categories.filter((c) => c._id !== id),
                }));
            },

            fetchCategories: async () => {
                // Placeholder
            },

            getDefaultCategories: () => {
                return get().categories.filter((c) => c.isDefault);
            },

            // Account actions
            addAccount: (account) => {
                const newAccount: Account = {
                    ...account,
                    _id: `acc-${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };

                set((state) => ({
                    accounts: [...state.accounts, newAccount],
                }));
            },

            updateAccount: (id, data) => {
                set((state) => ({
                    accounts: state.accounts.map((a) =>
                        a._id === id
                            ? {
                                  ...a,
                                  ...data,
                                  updatedAt: new Date().toISOString(),
                              }
                            : a
                    ),
                }));
            },

            deleteAccount: (id) => {
                set((state) => ({
                    accounts: state.accounts.filter((a) => a._id !== id),
                }));
            },

            fetchAccounts: async () => {
                // Placeholder
            },

            updateAccountBalance: (accountId, amount) => {
                set((state) => ({
                    accounts: state.accounts.map((a) =>
                        a._id === accountId
                            ? {
                                  ...a,
                                  currentBalance: a.currentBalance + amount,
                              }
                            : a
                    ),
                }));
            },

            // Budget actions
            addBudget: (budget) => {
                const newBudget: Budget = {
                    ...budget,
                    _id: `bdg-${Date.now()}`,
                    spent: 0,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };

                set((state) => ({
                    budgets: [...state.budgets, newBudget],
                }));
            },

            updateBudget: (id, data) => {
                set((state) => ({
                    budgets: state.budgets.map((b) =>
                        b._id === id
                            ? {
                                  ...b,
                                  ...data,
                                  updatedAt: new Date().toISOString(),
                              }
                            : b
                    ),
                }));
            },

            deleteBudget: (id) => {
                set((state) => ({
                    budgets: state.budgets.filter((b) => b._id !== id),
                }));
            },

            fetchBudgets: async () => {
                // Placeholder
            },

            calculateBudgetUsage: (budgetId) => {
                const { budgets } = get();
                const budget = budgets.find((b) => b._id === budgetId);
                if (!budget) return 0;
                return (budget.spent / budget.limit) * 100;
            },

            // Bill actions
            addBill: (bill) => {
                const newBill: Bill = {
                    ...bill,
                    _id: `bill-${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };

                set((state) => ({
                    bills: [...state.bills, newBill],
                }));
            },

            updateBill: (id, data) => {
                set((state) => ({
                    bills: state.bills.map((b) =>
                        b._id === id
                            ? {
                                  ...b,
                                  ...data,
                                  updatedAt: new Date().toISOString(),
                              }
                            : b
                    ),
                }));
            },

            deleteBill: (id) => {
                set((state) => ({
                    bills: state.bills.filter((b) => b._id !== id),
                }));
            },

            fetchBills: async () => {
                // Placeholder
            },

            // Settings
            updateSettings: (settings) => {
                set((state) => ({
                    settings: state.settings
                        ? { ...state.settings, ...settings }
                        : (settings as ExpenseSettings),
                }));
            },

            fetchSettings: async () => {
                // Placeholder
            },

            // Analytics
            calculateAnalytics: () => {
                const { transactions, accounts } = get();
                const now = new Date();
                const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

                const totalBalance = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);

                const thisMonthTransactions = transactions.filter((t) => {
                    const transactionMonth = t.date.substring(0, 7);
                    return transactionMonth === currentMonth;
                });

                const thisMonthIncome = thisMonthTransactions
                    .filter((t) => t.type === 'income')
                    .reduce((sum, t) => sum + t.amount, 0);

                const thisMonthExpense = thisMonthTransactions
                    .filter((t) => t.type === 'expense')
                    .reduce((sum, t) => sum + t.amount, 0);

                return {
                    totalBalance,
                    thisMonthIncome,
                    thisMonthExpense,
                    monthlyStats: [],
                    categoryTrends: {},
                    topCategories: [],
                };
            },

            getMonthlyStats: (month) => {
                // Placeholder
                return undefined;
            },

            clear: () => {
                set({
                    transactions: [],
                    categories: [],
                    accounts: [],
                    budgets: [],
                    bills: [],
                    settings: null,
                    analytics: null,
                });
            },
        }),
        {
            name: 'expense-store',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                transactions: state.transactions,
                categories: state.categories,
                accounts: state.accounts,
                budgets: state.budgets,
                bills: state.bills,
                settings: state.settings,
            }),
        }
    )
);
