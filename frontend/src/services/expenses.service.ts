import api from './api';

export interface ExpenseItem {
    id: string;
    date: string;
    category: string;
    description: string;
    receipt?: string;
    amount: number;
}

export const expensesService = {
    getAll: async (): Promise<{ data: ExpenseItem[] }> => {
        const { data } = await api.get('/expenses');
        return data;
    },

    create: async (payload: {
        date: string;
        category: string;
        description: string;
        receipt?: string;
        amount: number;
    }): Promise<ExpenseItem> => {
        const { data } = await api.post('/expenses', payload);
        return data.data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`/expenses/${id}`);
    },
};
