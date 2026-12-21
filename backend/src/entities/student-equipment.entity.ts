
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Student } from './student.entity';
import { Product } from './product.entity';
import { Club } from './club.entity';

export enum EquipmentStatus {
    ACTIVE = 'ACTIVE',
    NEEDS_RENEWAL = 'NEEDS_RENEWAL',
    NOT_PURCHASED = 'NOT_PURCHASED' // Virtual status, not stored
}

@Entity('student_equipment')
@Index(['studentId'])
@Index(['clubId'])
@Index(['productId'])
@Index(['renewalDate'])
export class StudentEquipment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Student)
    @JoinColumn({ name: 'studentId' })
    student: Student;

    @Column({ type: 'uuid' })
    studentId: string;

    @ManyToOne(() => Product)
    @JoinColumn({ name: 'productId' })
    product: Product;

    @Column({ type: 'uuid' })
    productId: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column({ type: 'date' })
    purchaseDate: Date;

    @Column({ type: 'date', nullable: true })
    renewalDate: Date;

    @Column({
        type: 'enum',
        enum: EquipmentStatus,
        default: EquipmentStatus.ACTIVE
    })
    status: EquipmentStatus;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
