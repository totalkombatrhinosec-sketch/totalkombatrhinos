import { IsString, IsNotEmpty, IsInt, IsOptional, Min } from 'class-validator';

export class CreateBeltDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsInt()
    @Min(1)
    order: number;

    @IsString()
    @IsOptional()
    color?: string;

    @IsString()
    @IsOptional()
    secondaryColor?: string;

    @IsString()
    @IsOptional()
    level?: string;

    @IsString()
    @IsOptional()
    reqs?: string;

    @IsString()
    @IsOptional()
    kup?: string;
}

export class UpdateBeltDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsInt()
    @Min(1)
    @IsOptional()
    order?: number;

    @IsString()
    @IsOptional()
    color?: string;

    @IsString()
    @IsOptional()
    secondaryColor?: string;

    @IsString()
    @IsOptional()
    level?: string;

    @IsString()
    @IsOptional()
    reqs?: string;

    @IsString()
    @IsOptional()
    kup?: string;
}
