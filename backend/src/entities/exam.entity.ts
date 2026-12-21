import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { Belt } from './belt.entity';

export enum ExamStatus {
    PASSED = 'PASSED',
    FAILED = 'FAILED',
    PENDING = 'PENDING'
}

@Entity('exams')
@Index(['studentId'])
@Index(['clubId'])
@Index(['targetBeltId'])
@Index(['date'])
@Index(['clubId', 'status'])
export class Exam {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Student)
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @Column({ type: 'uuid' })
    clubId: string;

    @ManyToOne(() => Belt)
    @JoinColumn({ name: 'targetBeltId' })
    targetBelt: Belt;

    @Column({ type: 'uuid' })
    targetBeltId: string;

    @Column({ type: 'date' })
    date: Date;

    @Column({ type: 'enum', enum: ExamStatus, default: ExamStatus.PENDING })
    status: ExamStatus;

    @Column({ type: 'int', nullable: true })
    score: number;

    @Column({ type: 'text', nullable: true })
    evaluator: string;

    @Column({ type: 'text', nullable: true })
    notes: string;

    @CreateDateColumn()
    createdAt: Date;
}
