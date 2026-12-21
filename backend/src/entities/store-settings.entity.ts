import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { Club } from './club.entity';

export const DEFAULT_STORE_CATEGORIES = [
    'Uniformes',
    'Protecciones',
    'Accesorios',
    'Exámenes',
    'Merchandising',
];

@Entity('store_settings')
@Index(['clubId'], { unique: true })
export class StoreSettings {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Club)
    @JoinColumn({ name: 'clubId' })
    club: Club;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column({ default: false })
    payphoneEnabled: boolean;

    @Column({ nullable: true })
    payphoneStoreId: string;

    @Column({ nullable: true })
    payphoneToken: string;

    @Column({ default: true })
    cashEnabled: boolean;

    @Column({ type: 'simple-json', nullable: true })
    categories: string[];

    @Column({ default: true })
    hideOutOfStock: boolean;

    @Column({ default: false })
    allowReservations: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
