
import { IsString, IsNotEmpty, IsNumber, IsDateString, Min } from 'class-validator';

export class CreatePaymentDto {
    @IsString()
    @IsNotEmpty()
    studentId: string;

    @IsNumber()
    @Min(0)
    amount: number;

    @IsDateString()
    @IsNotEmpty()
    dueDate: string;
}
