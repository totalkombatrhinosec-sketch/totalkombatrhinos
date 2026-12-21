import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';

@Entity('student_notes')
@Index(['studentId'])
@Index(['clubId'])
export class StudentNote {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Student, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column({ default: 'Administrador' })
    authorName: string;

    @Column({ default: 'General' })
    category: string; // Técnica | Comportamiento | Médica | General

    @Column({ type: 'text' })
    content: string;

    @Column({ default: false })
    isPinned: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
