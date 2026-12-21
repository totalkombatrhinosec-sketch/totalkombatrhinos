import api from './api';
import { Product, StoreSettings } from '../types/ecommerce.types';

export const ecommerceService = {
    getProducts: async (category?: string): Promise<Product[]> => {
        const params: any = {};
        if (category) params.category = category;
        const { data } = await api.get('/products', { params });
        const products = data.data || [];
        return products.map((product: any) => ({
            ...product,
            price: Number(product.price),
        }));
    },

    createProduct: async (productData: Partial<Product>): Promise<Product> => {
        const { data } = await api.post('/products', productData);
        return { ...data.data, price: Number(data.data.price) };
    },

    updateProduct: async (id: string, productData: Partial<Product>): Promise<Product> => {
        const { data } = await api.patch(`/products/${id}`, productData);
        return { ...data.data, price: Number(data.data.price) };
    },

    deleteProduct: async (id: string): Promise<void> => {
        await api.delete(`/products/${id}`);
    },

    createOrder: async (items: { productId: string; quantity: number }[]): Promise<any> => {
        const { data } = await api.post('/orders', { items });
        return data;
    },

    getOrders: async (params?: { status?: string; page?: number; limit?: number }): Promise<{ data: any[]; pagination?: any }> => {
        const { data } = await api.get('/orders', { params });
        return data;
    },

    markOrderPaid: async (id: string): Promise<any> => {
        const { data } = await api.patch(`/orders/${id}/pay`);
        return data.data;
    },

    markOrderDelivered: async (id: string): Promise<any> => {
        const { data } = await api.patch(`/orders/${id}/deliver`);
        return data.data;
    },

    getStoreSettings: async (): Promise<StoreSettings> => {
        const { data } = await api.get('/ecommerce/settings');
        return data.data;
    },

    updateStoreSettings: async (payload: Partial<StoreSettings>): Promise<StoreSettings> => {
        const { data } = await api.patch('/ecommerce/settings', payload);
        return data.data;
    },
};
