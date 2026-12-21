
export interface Product {
    id: string;
    name: string;
    price: number;
    description?: string;
    imageUrl?: string;
    category: string;
    stock: number;
    isExclusive: boolean;
    clubId: string;
}

export interface CartItem extends Product {
    quantity: number;
}

export interface Order {
    id: string;
    items: CartItem[];
    totalAmount: number;
    status: 'PENDING' | 'PAID' | 'DELIVERED' | 'CANCELLED';
    createdAt: string;
}

export interface StoreSettings {
    id?: string;
    clubId?: string;
    payphoneEnabled: boolean;
    payphoneStoreId: string;
    payphoneToken?: string;
    cashEnabled: boolean;
    categories: string[];
    hideOutOfStock: boolean;
    allowReservations: boolean;
}
