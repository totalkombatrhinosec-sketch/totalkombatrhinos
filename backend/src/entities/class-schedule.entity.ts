import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ClassGroup } from './class-group.entity';

@Entity('class_schedules')
@Index(['classGroupId'])
export class ClassSchedule {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => ClassGroup, group => group.schedules, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'classGroupId' })
    classGroup: ClassGroup;

    @Column({ type: 'uuid' })
    classGroupId: string;

    @Column()
    dayOfWeek: string; // Ej: "Lunes", "Martes"

    @Column({ type: 'time' })
    startTime: string; // Ej: "18:00:00"

    @Column({ type: 'time' })
    endTime: string; // Ej: "19:30:00"

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
