
import { IsString, IsNotEmpty, IsEmail, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { StudentStatus } from '../../entities/student.entity';

export class CreateStudentDto {
    @IsString()
    @IsNotEmpty()
    firstName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    cedula?: string;

    @IsString()
    @IsOptional()
    beltLevel?: string;

    @IsDateString()
    @IsOptional()
    birthDate?: string;

    @IsDateString()
    @IsOptional()
    joinDate?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    gender?: string;

    @IsString()
    @IsOptional()
    address?: string;

    // Optional: maybe password if we want custom one, otherwise default
    @IsString()
    @IsOptional()
    password?: string;
}

export class UpdateStudentDto {
    @IsString()
    @IsOptional()
    firstName?: string;

    @IsString()
    @IsOptional()
    lastName?: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    cedula?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsString()
    @IsOptional()
    gender?: string;

    @IsString()
    @IsOptional()
    beltLevel?: string;

    @IsDateString()
    @IsOptional()
    birthDate?: string;
}

export class ChangeBeltDto {
    @IsString()
    @IsNotEmpty()
    newBelt: string;
}

export class ChangeStatusDto {
    @IsEnum(StudentStatus)
    @IsNotEmpty()
    status: StudentStatus;
}

export class DeleteStudentDto {
    @IsString()
    @IsNotEmpty()
    password: string;
}
