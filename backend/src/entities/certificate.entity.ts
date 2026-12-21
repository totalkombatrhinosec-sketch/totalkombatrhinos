
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { Course } from './course.entity';
import { Club } from './club.entity';

@Entity('certificates')
@Index(['studentId'])
@Index(['courseId'])
@Index(['certificateCode'], { unique: true })
@Index(['clubId'])
@Index(['issuedAt'])
export class Certificate {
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

    @Column({ unique: true })
    certificateCode: string;

    @Column()
    qrCodeUrl: string;

    @CreateDateColumn()
    issuedAt: Date;
}
