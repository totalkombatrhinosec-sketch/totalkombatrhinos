import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
    ManyToOne,
    JoinColumn,
    DeleteDateColumn,
    Index,
} from 'typeorm';
import { RefreshToken } from './refresh-token.entity';
import { Club } from './club.entity';
import { Exclude } from 'class-transformer';

export enum UserRole {
    CLUB_OWNER = 'CLUB_OWNER',
    CLUB_ADMIN = 'CLUB_ADMIN',
    INSTRUCTOR = 'INSTRUCTOR',
    RECEPTIONIST = 'RECEPTIONIST',
    STUDENT_PARENT = 'STUDENT_PARENT',
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 255, unique: true })
    @Index()
    email: string;

    @Column({ type: 'varchar', length: 255 })
    @Exclude()
    password: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    firstName: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    lastName: string;

    @Column({ type: 'enum', enum: UserRole, default: UserRole.STUDENT_PARENT })
    @Index()
    role: UserRole;

    @Column({ type: 'varchar', nullable: true })
    profileImage: string;

    @ManyToOne(() => Club, club => club.users)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid', nullable: true })
    @Index()
    clubId: string | null;

    @Column({ type: 'boolean', default: false })
    isVerified: boolean;

    @Column({ type: 'int', default: 0 })
    failedAttempts: number;

    @Column({ type: 'timestamp', nullable: true })
    lockUntil: Date | null;

    @Column({ type: 'varchar', nullable: true })
    resetPasswordToken: string | null;

    @Column({ type: 'timestamp', nullable: true })
    resetPasswordExpires: Date | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

    @OneToMany(() => RefreshToken, (refreshToken) => refreshToken.user)
    refreshTokens: RefreshToken[];
}
