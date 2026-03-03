import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CONFIG } from '../../config';
import {
    Transaction,
    Category,
    Account,
    Budget,
    Bill,
    ExpenseSettings,
} from './types';

const expenseAPI = axios.create({
    baseURL: `${CONFIG.API_BASE_URL}/expenses`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
expenseAPI.interceptors.request.use(async (config) => {
    try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    } catch (error) {
        console.error('Error retrieving token:', error);
    }
    return config;
});

// Transaction endpoints
export const getTransactions = () => expenseAPI.get<Transaction[]>('/transactions');

export const createTransaction = (data: Omit<Transaction, '_id' | 'createdAt' | 'updatedAt' | 'synced'>) =>
    expenseAPI.post<Transaction>('/transactions', data);

export const updateTransaction = (id: string, data: Partial<Transaction>) =>
    expenseAPI.put<Transaction>(`/transactions/${id}`, data);

export const deleteTransaction = (id: string) =>
    expenseAPI.delete(`/transactions/${id}`);

export const getTransactionsByDateRange = (startDate: string, endDate: string) =>
    expenseAPI.get<Transaction[]>('/transactions/range', { params: { startDate, endDate } });

// Category endpoints
export const getCategories = () => expenseAPI.get<Category[]>('/categories');

export const createCategory = (data: Omit<Category, '_id' | 'createdAt' | 'updatedAt'>) =>
    expenseAPI.post<Category>('/categories', data);

export const updateCategory = (id: string, data: Partial<Category>) =>
    expenseAPI.put<Category>(`/categories/${id}`, data);

export const deleteCategory = (id: string) =>
    expenseAPI.delete(`/categories/${id}`);

export const getDefaultCategories = () =>
    expenseAPI.get<Category[]>('/categories/default');

// Account endpoints
export const getAccounts = () => expenseAPI.get<Account[]>('/accounts');

export const createAccount = (data: Omit<Account, '_id' | 'createdAt' | 'updatedAt'>) =>
    expenseAPI.post<Account>('/accounts', data);

export const updateAccount = (id: string, data: Partial<Account>) =>
    expenseAPI.put<Account>(`/accounts/${id}`, data);

export const deleteAccount = (id: string) =>
    expenseAPI.delete(`/accounts/${id}`);

// Budget endpoints
export const getBudgets = () => expenseAPI.get<Budget[]>('/budgets');

export const createBudget = (data: Omit<Budget, '_id' | 'createdAt' | 'updatedAt'>) =>
    expenseAPI.post<Budget>('/budgets', data);

export const updateBudget = (id: string, data: Partial<Budget>) =>
    expenseAPI.put<Budget>(`/budgets/${id}`, data);

export const deleteBudget = (id: string) =>
    expenseAPI.delete(`/budgets/${id}`);

// Bill endpoints
export const getBills = () => expenseAPI.get<Bill[]>('/bills');

export const createBill = (data: Omit<Bill, '_id' | 'createdAt' | 'updatedAt'>) =>
    expenseAPI.post<Bill>('/bills', data);

export const updateBill = (id: string, data: Partial<Bill>) =>
    expenseAPI.put<Bill>(`/bills/${id}`, data);

export const deleteBill = (id: string) =>
    expenseAPI.delete(`/bills/${id}`);

// Settings endpoints
export const getSettings = () => expenseAPI.get<ExpenseSettings>('/settings');

export const updateSettings = (data: Partial<ExpenseSettings>) =>
    expenseAPI.put<ExpenseSettings>('/settings', data);

// Analytics endpoints
export const getAnalytics = () =>
    expenseAPI.get('/analytics');

export const getMonthlyStats = (month: string) =>
    expenseAPI.get(`/analytics/month/${month}`);

export default expenseAPI;
