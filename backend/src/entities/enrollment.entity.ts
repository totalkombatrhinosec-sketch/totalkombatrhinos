
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { Course } from './course.entity';
import { Club } from './club.entity';

export enum EnrollmentStatus {
    ENROLLED = 'ENROLLED',
    COMPLETED = 'COMPLETED',
}

@Entity('enrollments')
@Index(['studentId'])
@Index(['courseId'])
@Index(['clubId'])
export class Enrollment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Student)
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @ManyToOne(() => Course)
    @JoinColumn({ name: 'courseId' })
    course: Course;

    @Column({ type: 'uuid' })
    courseId: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column({
        type: 'enum',
        enum: EnrollmentStatus,
        default: EnrollmentStatus.ENROLLED
    })
    status: EnrollmentStatus;

    @CreateDateColumn()
    enrolledAt: Date;

    @Column({ type: 'timestamp', nullable: true })
    completedAt: Date;

    @Column({ default: 0 })
    pointsEarned: number;
}
