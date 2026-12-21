import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Club } from './club.entity';
import { Student } from './student.entity';
import { MembershipPlan } from './membership-plan.entity';

@Entity('student_memberships')
@Index(['clubId'])
@Index(['studentId'])
@Index(['planId'])
@Index(['status'])
export class StudentMembership {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @ManyToOne(() => Student)
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @ManyToOne(() => MembershipPlan, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'planId' })
    plan: MembershipPlan;

    @Column({ type: 'uuid', nullable: true })
    planId: string;

    @Column({ type: 'date' })
    startDate: Date;

    @Column({ type: 'date', nullable: true })
    endDate: Date;

    @Column({ default: 'ACTIVO' })
    status: string; // ACTIVO, PAUSADO, FINALIZADO

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
