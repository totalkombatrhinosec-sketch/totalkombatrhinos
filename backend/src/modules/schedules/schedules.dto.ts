export interface CreateScheduleTemplateDto {
    name: string;
    daysOfWeek: string[];
    startTime: string;
    endTime: string;
}

export interface UpdateScheduleTemplateDto {
    name?: string;
    daysOfWeek?: string[];
    startTime?: string;
    endTime?: string;
}
