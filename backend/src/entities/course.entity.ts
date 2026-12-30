
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Club } from './club.entity';

@Entity('courses')
@Index(['clubId'])
export class Course {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column()
    title: string;

    @Column({ type: 'text' })
    description: string;

    @Column({ nullable: true })
    beltRequired: string;

    @Column('decimal', { precision: 10, scale: 2, default: 0 })
    price: number;

    @Column({ default: false })
    isFree: boolean;

    @Column({ type: 'text', nullable: true })
    videoUrl: string | null;

    @Column({ type: 'text', nullable: true })
    thumbnailUrl: string | null;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
