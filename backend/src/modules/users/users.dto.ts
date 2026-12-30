import { IsBoolean, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../entities/user.entity';

const ALLOWED_STAFF_ROLES = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.INSTRUCTOR,
    UserRole.RECEPTIONIST,
];

export class CreateStaffDto {
    @IsEmail()
    email: string;

    @IsString()
    @IsNotEmpty()
    firstName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsOptional()
    @IsIn(ALLOWED_STAFF_ROLES, { message: 'Rol de staff inválido' })
    role?: UserRole;

    @IsString()
    @IsNotEmpty()
    currentPassword: string;
}

export class UpdateStaffDto {
    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    firstName?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    lastName?: string;

    @IsOptional()
    @IsString()
    @MinLength(8)
    password?: string;

    @IsOptional()
    @IsIn(ALLOWED_STAFF_ROLES, { message: 'Rol de staff inválido' })
    role?: UserRole;

    @IsOptional()
    @IsBoolean()
    isVerified?: boolean;

    @IsOptional()
    @IsString()
    currentPassword?: string;
}
