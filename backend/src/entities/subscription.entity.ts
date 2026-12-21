
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Club } from './club.entity';
import { PlanType } from './club.entity';

export enum SubscriptionStatus {
    ACTIVE = 'ACTIVE',
    CANCELLED = 'CANCELLED',
    PAST_DUE = 'PAST_DUE',
}

@Entity('subscriptions')
@Index(['clubId'])
@Index(['status'])
@Index(['nextBillingDate'])
@Index(['licenseRenewalDate'])
export class Subscription {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column({
        type: 'enum',
        enum: PlanType
    })
    planType: PlanType;

    @Column({
        type: 'enum',
        enum: SubscriptionStatus,
        default: SubscriptionStatus.ACTIVE
    })
    status: SubscriptionStatus;

    @Column({ type: 'timestamptz' })
    startDate: Date;

    @Column({ type: 'timestamptz' })
    nextBillingDate: Date;

    @Column({ type: 'timestamptz' })
    licenseRenewalDate: Date;

    @CreateDateColumn()
    createdAt: Date;
}
