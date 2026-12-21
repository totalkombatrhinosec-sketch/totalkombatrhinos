import { IsEnum } from 'class-validator';
import { PlanType } from '../../entities/club.entity';

export class UpdatePlanDto {
    @IsEnum(PlanType)
    planType: PlanType;
}
