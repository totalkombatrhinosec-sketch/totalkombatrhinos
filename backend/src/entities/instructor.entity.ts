import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Club } from './club.entity';

@Entity('instructors')
@Index(['clubId'])
export class Instructor {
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
    degree: string;

    @Column({ nullable: true })
    photo: string;

    @Column({ default: 'Activo' })
    status: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
