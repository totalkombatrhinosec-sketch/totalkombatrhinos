import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateEventDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsOptional()
    type?: string;

    @IsDateString()
    date: string;

    @IsString()
    @IsOptional()
    location?: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    cost?: number;

    @IsString()
    @IsOptional()
    description?: string;
}

export class UpdateEventDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    type?: string;

    @IsDateString()
    @IsOptional()
    date?: string;

    @IsString()
    @IsOptional()
    location?: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    cost?: number;

    @IsString()
    @IsOptional()
    description?: string;
}
