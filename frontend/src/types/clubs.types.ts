
export interface Club {
    id: string;
    name: string;
    address?: string;
    contactPhone?: string;
    logo?: string;
    status: 'ACTIVE' | 'INACTIVE';
    subscriptionStatus: 'ACTIVE' | 'EXPIRED' | 'PENDING';
    createdAt: string;
    users?: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: string;
    }[];
}
