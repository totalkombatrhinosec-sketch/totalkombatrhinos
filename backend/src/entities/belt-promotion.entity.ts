import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { Belt } from './belt.entity';

@Entity('belt_promotions')
@Index(['studentId'])
@Index(['clubId'])
@Index(['fromBeltId'])
@Index(['toBeltId'])
@Index(['date'])
export class BeltPromotion {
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
    @JoinColumn({ name: 'fromBeltId' })
    fromBelt: Belt;

    @Column({ type: 'uuid', nullable: true })
    fromBeltId: string;

    @ManyToOne(() => Belt)
    @JoinColumn({ name: 'toBeltId' })
    toBelt: Belt;

    @Column({ type: 'uuid' })
    toBeltId: string;

    @Column({ type: 'date' })
    date: Date;

    @Column({ type: 'text', nullable: true })
    notes: string;

    @CreateDateColumn()
    createdAt: Date;
}
