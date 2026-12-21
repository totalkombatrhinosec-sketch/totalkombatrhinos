
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { Club } from './club.entity';

export enum PointTransactionType {
    ATTENDANCE = 'ATTENDANCE',
    PAYMENT = 'PAYMENT',
    COMPETITION = 'COMPETITION',
    COURSE = 'COURSE',
    EVENT = 'EVENT',
    STORE_PURCHASE = 'STORE_PURCHASE',
}

@Entity('point_transactions')
@Index(['studentId'])
@Index(['clubId'])
@Index(['createdAt'])
export class PointTransaction {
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

    @Column({
        type: 'enum',
        enum: PointTransactionType
    })
    type: PointTransactionType;

    @Column()
    points: number;

    @CreateDateColumn()
    createdAt: Date;
}
