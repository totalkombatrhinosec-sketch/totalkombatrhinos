
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Event } from './event.entity';
import { Student } from './student.entity';

@Entity('event_participations')
@Index(['eventId'])
@Index(['studentId'])
export class EventParticipation {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Event)
    @JoinColumn({ name: 'eventId' })
    event: Event;

    @Column({ type: 'uuid' })
    eventId: string;

    @ManyToOne(() => Student)
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @Column({ default: 'pendiente' })
    paymentStatus: string;

    @Column({ type: 'uuid', nullable: true })
    paymentId: string | null;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    amountPaid: number | null;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    clubProfit: number | null;

    @Column({ type: 'varchar', nullable: true })
    role?: string;

    @Column({ type: 'varchar', nullable: true })
    category?: string;

    @Column({ type: 'varchar', nullable: true })
    result?: string;

    @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    registrationDate: Date;
}
