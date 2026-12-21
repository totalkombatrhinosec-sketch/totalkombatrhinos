
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('audit_logs')
@Index(['userId'])
@Index(['action'])
@Index(['entity'])
@Index(['entityId'])
@Index(['createdAt'])
export class AuditLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid', nullable: true })
    userId: string; // Nullable for system actions or unauthenticated users (though rare)

    @Column()
    action: string; // 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', etc.

    @Column()
    entity: string; // 'Student', 'Payment', etc.

    @Column({ type: 'uuid', nullable: true })
    entityId: string;

    @Column({ type: 'simple-json', nullable: true })
    details: any; // Optional: store details of what changed

    @CreateDateColumn()
    createdAt: Date;
}
