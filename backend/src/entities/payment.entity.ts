
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { Club } from './club.entity';

export enum PaymentStatus {
    PAID = 'PAID',
    PENDING = 'PENDING',
    LATE = 'LATE',
}

@Entity('payments')
@Index(['clubId'])
@Index(['studentId'])
@Index(['dueDate'])
@Index(['status'])
@Index(['createdAt'])
export class Payment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Student)
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column('decimal', { precision: 10, scale: 2 })
    amount: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    passThroughAmount: number;

    @Column({ type: 'varchar', nullable: true, default: 'Mensualidad' })
    concept: string;

    @Column({ type: 'varchar', nullable: true, default: 'MEMBERSHIP' })
    category: string; // 'MEMBERSHIP' | 'EVENT' | 'STORE' | 'OTHER'

    @Column({ type: 'uuid', nullable: true })
    eventId: string | null;

    @Column({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING
    })
    status: PaymentStatus;

    @Column({ type: 'date' })
    dueDate: Date;

    @Column({ type: 'timestamptz', nullable: true })
    paidAt: Date;

    @Column({ default: 0 })
    pointsEarned: number;

    @Column({ type: 'varchar', nullable: true })
    method: string;

    @CreateDateColumn()
    createdAt: Date;
}
