import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index, OneToMany } from 'typeorm';
import { User } from './user.entity';

export enum PlanType {
    BASIC = 'BASIC',
    PRO = 'PRO',
    ELITE = 'ELITE',
}

@Entity('clubs')
@Index(['name'])
@Index(['planType'])
@Index(['createdAt'])
export class Club {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column({ nullable: true })
    logoUrl: string;

    @Column({ nullable: true })
    address: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ nullable: true })
    email: string;

    @Column({
        type: 'enum',
        enum: PlanType,
        default: PlanType.BASIC
    })
    planType: PlanType;

    @Column({ default: true })
    isActive: boolean;

    @Column('decimal', { precision: 10, scale: 2, default: 50 })
    monthlyFee: number;

    @Column('decimal', { precision: 10, scale: 2, default: 30 })
    enrollmentFee: number;

    @Column({ type: 'int', default: 15 })
    lateToleranceMinutes: number;

    @Column({ nullable: true })
    payphoneStoreId: string;

    @Column({ nullable: true })
    payphoneToken: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

    @OneToMany(() => User, user => user.club)
    users: User[];
}
