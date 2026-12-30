
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { Club } from './club.entity';

export enum AttendanceStatus {
    PRESENT = 'PRESENT',
    ABSENT = 'ABSENT',
    LATE = 'LATE',
    EXCUSED = 'EXCUSED',
}

@Entity('attendance')
@Index(['studentId'])
@Index(['clubId'])
@Index(['date'])
@Index(['clubId', 'date'])
@Index(['clubId', 'date', 'classGroupId'])
@Index(['studentId', 'date'])
export class Attendance {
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

    @Column({ type: 'uuid', nullable: true })
    classGroupId: string | null;

    @Column({ type: 'date' })
    date: Date;

    @Column({
        type: 'enum',
        enum: AttendanceStatus,
        default: AttendanceStatus.PRESENT
    })
    status: AttendanceStatus;

    @Column({ default: 0 })
    pointsEarned: number;

    @Column({ type: 'boolean', default: false })
    autoMarked: boolean;

    @CreateDateColumn()
    createdAt: Date;
}
