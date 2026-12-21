import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('communication_campaigns')
@Index(['clubId'])
export class CommunicationCampaign {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column()
    title: string;

    @Column({ default: 'push' })
    channel: string; // whatsapp | email | push

    @Column({ default: 'all' })
    audience: string;

    @Column({ type: 'text' })
    message: string;

    @Column({ type: 'int', default: 0 })
    recipientsCount: number;

    @Column({ default: 'Enviado' })
    status: string;

    @CreateDateColumn()
    createdAt: Date;
}

@Entity('message_templates')
@Index(['clubId'])
export class MessageTemplate {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    clubId: string;

    @Column()
    name: string;

    @Column()
    subject: string;

    @Column({ type: 'text' })
    content: string;

    @Column({ default: 'General' })
    category: string;

    @CreateDateColumn()
    createdAt: Date;
}
