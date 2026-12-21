import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, Index, OneToMany } from 'typeorm';
import { Club } from './club.entity';
import { ClassSchedule } from './class-schedule.entity';
import { ScheduleTemplate } from './schedule-template.entity';
import { StudentClassGroup } from './student-class-group.entity';

@Entity('class_groups')
@Index(['clubId'])
@Index(['scheduleTemplateId'])
export class ClassGroup {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column()
    name: string;

    @Column({ nullable: true })
    subtitle: string;

    @Column({ nullable: true })
    level: string;

    @Column({ nullable: true })
    beltColor: string;

    @Column({ nullable: true })
    instructorName: string;

    @Column({ nullable: true })
    instructorDegree: string;

    @Column({ type: 'int', default: 20 })
    capacity: number;

    @Column({ default: 'Dojo Central' })
    location: string;

    @Column({ default: 'Activa' })
    status: string;

    @ManyToOne(() => ScheduleTemplate, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'scheduleTemplateId' })
    scheduleTemplate: ScheduleTemplate;

    @Column({ type: 'uuid', nullable: true })
    scheduleTemplateId: string;

    @OneToMany(() => StudentClassGroup, studentClass => studentClass.classGroup)
    students: StudentClassGroup[];

    @OneToMany(() => ClassSchedule, schedule => schedule.classGroup)
    schedules: ClassSchedule[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
