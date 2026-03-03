import { create } from 'zustand';

export interface Note {
    id: string;
    title: string;
    content: string;
    createdAt: number;
}

export interface Expense {
    id: string;
    amount: number;
    category: string;
    description: string;
    date: number;
}

interface DataState {
    notes: Note[];
    expenses: Expense[];
    addNote: (note: Omit<Note, 'id' | 'createdAt'>) => void;
    addExpense: (expense: Omit<Expense, 'id' | 'date'>) => void;
    clearAll: () => void;
    importSnapshot: (snapshot: { notes: Note[], expenses: Expense[] }) => void;
}

export const useDataStore = create<DataState>((set) => ({
    notes: [],
    expenses: [],
    addNote: (note) => set((state) => ({
        notes: [...state.notes, { ...note, id: Math.random().toString(36), createdAt: Date.now() }]
    })),
    addExpense: (expense) => set((state) => ({
        expenses: [...state.expenses, { ...expense, id: Math.random().toString(36), date: Date.now() }]
    })),
    clearAll: () => set({ notes: [], expenses: [] }),
    importSnapshot: (snapshot) => set({
        notes: snapshot.notes || [],
        expenses: snapshot.expenses || []
    }),
}));
