export interface CreateClassGroupDto {
    name: string;
    subtitle?: string;
    level?: string;
    beltColor?: string;
    instructorName?: string;
    instructorDegree?: string;
    capacity: number;
    location?: string;
    scheduleTemplateId?: string;
    daysOfWeek?: string[];
    startTime?: string;
    endTime?: string;
}
