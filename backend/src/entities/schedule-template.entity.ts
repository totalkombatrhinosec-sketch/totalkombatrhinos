import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Club } from './club.entity';

@Entity('schedule_templates')
@Index(['clubId'])
export class ScheduleTemplate {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Club, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column()
    name: string; // Ej: "Tardes L-M-V"

    @Column('simple-array')
    daysOfWeek: string[]; // Ej: ["Lunes", "Miércoles"]

    @Column({ type: 'time' })
    startTime: string; // Ej: "18:00:00"

    @Column({ type: 'time' })
    endTime: string; // Ej: "19:30:00"

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
