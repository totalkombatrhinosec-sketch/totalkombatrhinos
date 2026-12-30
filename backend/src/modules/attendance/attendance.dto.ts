
import { IsString, IsNotEmpty, IsDateString, IsEnum, IsOptional, IsArray } from 'class-validator';
import { AttendanceStatus } from '../../entities/attendance.entity';

export class CreateAttendanceDto {
    @IsString()
    @IsNotEmpty()
    studentId: string;

    @IsDateString()
    @IsNotEmpty()
    date: string;

    @IsString()
    @IsOptional()
    classGroupId?: string;

    @IsEnum(AttendanceStatus)
    @IsOptional()
    status?: AttendanceStatus = AttendanceStatus.PRESENT;
}

export class BatchAttendanceDto {
    @IsArray()
    @IsString({ each: true })
    @IsNotEmpty()
    studentIds: string[];

    @IsDateString()
    @IsNotEmpty()
    date: string;

    @IsString()
    @IsOptional()
    classGroupId?: string;

    @IsEnum(AttendanceStatus)
    @IsOptional()
    status?: AttendanceStatus = AttendanceStatus.PRESENT;
}
