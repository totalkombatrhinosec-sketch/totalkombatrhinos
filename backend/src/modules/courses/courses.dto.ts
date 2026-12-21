
import { IsString, IsNotEmpty, IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateCourseDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsString()
    @IsOptional()
    beltRequired?: string;

    @IsNumber()
    @Min(0)
    price: number;

    @IsBoolean()
    @IsOptional()
    isFree?: boolean;
}

export class UpdateCourseDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    beltRequired?: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    price?: number;

    @IsBoolean()
    @IsOptional()
    isFree?: boolean;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
