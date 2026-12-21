import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { ClassGroup } from './class-group.entity';

@Entity('student_class_groups')
@Index(['studentId'])
@Index(['classGroupId'])
export class StudentClassGroup {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Student)
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @ManyToOne(() => ClassGroup, group => group.students, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'classGroupId' })
    classGroup: ClassGroup;

    @Column({ type: 'uuid' })
    classGroupId: string;

    @Column({ default: 'ACTIVO' })
    status: string;

    @CreateDateColumn()
    enrolledAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
