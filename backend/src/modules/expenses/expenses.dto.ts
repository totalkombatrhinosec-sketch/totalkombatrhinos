import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateExpenseDto {
    @IsString()
    @IsNotEmpty()
    category: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsNumber()
    @Min(0.01)
    amount: number;

    @IsDateString()
    @IsOptional()
    date?: string;

    @IsString()
    @IsOptional()
    paymentMethod?: string;
}
