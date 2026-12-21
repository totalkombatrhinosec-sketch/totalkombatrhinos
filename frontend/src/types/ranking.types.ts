
export interface GlobalRankingItem {
    studentId: string;
    nombre: string;
    clubName: string;
    beltLevel: string;
    totalPoints: number;
}

export interface ClubRankingItem {
    clubName: string;
    totalPoints: number;
    cantidadAlumnos: number;
}

export interface StudentRankingItem {
    id: string;
    name: string;
    points: number;
    beltLevel: string;
    profileImage?: string;
}
