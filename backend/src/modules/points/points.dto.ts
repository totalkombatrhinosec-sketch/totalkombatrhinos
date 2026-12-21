import { IsEnum, IsNotEmpty, IsNumber, IsUUID, NotEquals } from 'class-validator';
import { PointTransactionType } from '../../entities/point-transaction.entity';

export class AddPointsDto {
    @IsUUID()
    @IsNotEmpty()
    studentId: string;

    @IsEnum(PointTransactionType)
    type: PointTransactionType;

    @IsNumber()
    @NotEquals(0)
    amount: number;
}
