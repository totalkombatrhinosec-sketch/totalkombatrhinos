
import { IsString, IsNotEmpty, IsNumber, IsDateString, Min, IsOptional } from 'class-validator';

export class CreatePaymentDto {
    @IsString()
    @IsNotEmpty()
    studentId: string;

    @IsNumber()
    @Min(0)
    amount: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    passThroughAmount?: number;

    @IsString()
    @IsOptional()
    concept?: string;

    @IsString()
    @IsOptional()
    category?: string;

    @IsDateString()
    @IsNotEmpty()
    dueDate: string;
}
