
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsEmail, IsNumber } from 'class-validator';
import { PlanType } from '../../entities/club.entity';

export class CreateClubDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsEnum(PlanType)
    @IsOptional()
    planType?: PlanType;
}

export class UpdateClubDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    logoUrl?: string;

    @IsEnum(PlanType)
    @IsOptional()
    planType?: PlanType;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsNumber()
    @IsOptional()
    monthlyFee?: number;

    @IsNumber()
    @IsOptional()
    enrollmentFee?: number;

    @IsString()
    @IsOptional()
    payphoneStoreId?: string;

    @IsString()
    @IsOptional()
    payphoneToken?: string;
}
