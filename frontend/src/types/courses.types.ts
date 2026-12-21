
export interface Course {
    id: string;
    title: string;
    description: string;
    beltRequired: string | null;
    price: number;
    isFree: boolean;
    isActive: boolean;
    imageUrl?: string; // Optional if we add images later
    thumbnailUrl?: string;
    videoUrl?: string;
    createdAt: string;
}
