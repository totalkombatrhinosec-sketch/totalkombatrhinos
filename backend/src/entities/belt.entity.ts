
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Club } from './club.entity';

@Entity('belts')
@Index(['clubId'])
export class Belt {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column()
    order: number;

    @Column({ default: '#FFFFFF' })
    color: string;

    @Column({ nullable: true })
    secondaryColor: string;

    @Column({ default: 'Principiante' })
    level: string;

    @Column({ nullable: true })
    reqs: string;

    @Column({ nullable: true })
    kup: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @CreateDateColumn()
    createdAt: Date;
}
