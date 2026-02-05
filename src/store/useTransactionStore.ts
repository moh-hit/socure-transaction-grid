import { create } from "zustand";
import type { Transaction, EditableField } from "@/types/transaction";
import { mockTransactions } from "@/data/mockData";

interface EditHistoryEntry {
  transactionId: string;
  field: EditableField;
  oldValue: string;
  newValue: string;
  timestamp: number;
}

interface TransactionState {
  transactions: Transaction[];
  query: string;

  history: EditHistoryEntry[];
  future: EditHistoryEntry[];
  historyLimit: number;

  setQuery: (query: string) => void;
  updateTransaction: (id: string, field: EditableField, value: string) => void;
  undo: () => void;
  redo: () => void;

  canUndo: () => boolean;
  canRedo: () => boolean;
  getHistoryDisplay: () => EditHistoryEntry[];
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: mockTransactions,
  query: "",
  history: [],
  future: [],
  historyLimit: 10,

  setQuery: (query: string) => {
    set({ query });
  },

  updateTransaction: (id: string, field: EditableField, value: string) => {
    const { transactions, history, historyLimit } = get();
    
    const transactionIndex = transactions.findIndex((t) => t.id === id);
    if (transactionIndex === -1) return;

    const transaction = transactions[transactionIndex];
    const oldValue = transaction[field];

    if (oldValue === value) return;

    const historyEntry: EditHistoryEntry = {
      transactionId: id,
      field,
      oldValue,
      newValue: value,
      timestamp: Date.now(),
    };

    const newTransactions = [...transactions];
    newTransactions[transactionIndex] = {
      ...transaction,
      [field]: value,
    };

    const newHistory = [...history, historyEntry].slice(-historyLimit);

    set({
      transactions: newTransactions,
      history: newHistory,
      future: [],
    });
  },

  undo: () => {
    const { transactions, history, future, historyLimit } = get();
    
    if (history.length === 0) return;

    const lastEntry = history[history.length - 1];
    const newHistory = history.slice(0, -1);

    const transactionIndex = transactions.findIndex(
      (t) => t.id === lastEntry.transactionId
    );
    
    if (transactionIndex === -1) return;

    const newTransactions = [...transactions];
    newTransactions[transactionIndex] = {
      ...newTransactions[transactionIndex],
      [lastEntry.field]: lastEntry.oldValue,
    };

    const newFuture = [...future, lastEntry].slice(-historyLimit);

    set({
      transactions: newTransactions,
      history: newHistory,
      future: newFuture,
    });
  },

  redo: () => {
    const { transactions, history, future, historyLimit } = get();
    
    if (future.length === 0) return;

    const lastEntry = future[future.length - 1];
    const newFuture = future.slice(0, -1);

    const transactionIndex = transactions.findIndex(
      (t) => t.id === lastEntry.transactionId
    );
    
    if (transactionIndex === -1) return;

    const newTransactions = [...transactions];
    newTransactions[transactionIndex] = {
      ...newTransactions[transactionIndex],
      [lastEntry.field]: lastEntry.newValue,
    };

    const newHistory = [...history, lastEntry].slice(-historyLimit);

    set({
      transactions: newTransactions,
      history: newHistory,
      future: newFuture,
    });
  },

  canUndo: () => {
    return get().history.length > 0;
  },

  canRedo: () => {
    return get().future.length > 0;
  },

  getHistoryDisplay: () => {
    return [...get().history].reverse();
  },
}));
