
import { IsString, IsNotEmpty, IsNumber, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';

export class CreateProductDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @Min(0)
    price: number;

    @IsString()
    @IsNotEmpty()
    category: string;

    @IsInt()
    @Min(0)
    stock: number;

    @IsBoolean()
    @IsOptional()
    isExclusive?: boolean;

    @IsInt()
    @IsOptional()
    renewalPeriodMonths?: number;

    @IsBoolean()
    @IsOptional()
    isOfficialEquipment?: boolean;
}

export class UpdateProductDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    price?: number;

    @IsString()
    @IsOptional()
    category?: string;

    @IsInt()
    @Min(0)
    @IsOptional()
    stock?: number;

    @IsBoolean()
    @IsOptional()
    isExclusive?: boolean;

    @IsInt()
    @IsOptional()
    renewalPeriodMonths?: number;

    @IsBoolean()
    @IsOptional()
    isOfficialEquipment?: boolean;
}
