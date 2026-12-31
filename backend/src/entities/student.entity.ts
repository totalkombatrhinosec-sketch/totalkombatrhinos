
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index, OneToOne, JoinColumn, ManyToOne } from 'typeorm';
import { User } from './user.entity';
import { Club } from './club.entity';

export enum StudentStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
}

@Entity('students')
@Index(['clubId'])
@Index(['clubId', 'status'])
@Index(['clubId', 'cedula'], { unique: true, where: '"cedula" IS NOT NULL' })
@Index(['beltLevel'])
@Index(['createdAt'])
@Index(['deletedAt'])
export class Student {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => User)
    @JoinColumn()
    user: User;

    @Column({ type: 'uuid' })
    userId: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column({ unique: true, nullable: true }) // nullable true temporalmente para no romper datos existentes
    customId: string;

    @Column({ type: 'varchar', length: 20, nullable: true })
    cedula: string | null;

    @Column({ nullable: true })
    gender: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ nullable: true })
    address: string;

    @Column()
    beltLevel: string; // Relacionado con Belt, pero guardamos el valor aquí para simplificar queries

    @Column({ default: 0 })
    points: number;

    @Column({ type: 'date' })
    joinDate: Date;

    @Column({
        type: 'enum',
        enum: StudentStatus,
        default: StudentStatus.ACTIVE
    })
    status: StudentStatus;

    @Column({ type: 'date', nullable: true })
    birthDate: Date | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
