import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';

@Entity('student_documents')
@Index(['studentId'])
export class StudentDocument {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Student)
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @Column()
    title: string;

    @Column()
    fileName: string; // the physical name of the file on disk

    @Column({ type: 'int', default: 0 })
    fileSize: number; // size in bytes

    @Column({ default: 'application/pdf' })
    mimeType: string;

    @CreateDateColumn()
    uploadedAt: Date;
}
