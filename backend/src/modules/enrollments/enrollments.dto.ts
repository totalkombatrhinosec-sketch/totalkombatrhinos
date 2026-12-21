import { IsOptional, IsUUID } from 'class-validator';

export class CreateEnrollmentDto {
    @IsUUID()
    courseId: string;

    @IsUUID()
    @IsOptional()
    studentId?: string;
}
