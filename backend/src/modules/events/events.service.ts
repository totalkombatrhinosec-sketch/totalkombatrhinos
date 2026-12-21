import { AppDataSource } from '../../config/database.config';
import { Event } from '../../entities/event.entity';
import { EventParticipation } from '../../entities/event-participation.entity';
import fs from 'fs/promises';
import path from 'path';

export class EventsService {
    private eventRepository = AppDataSource.getRepository(Event);
    private participationRepository = AppDataSource.getRepository(EventParticipation);

    async getAll(clubId: string, options?: { page?: number; limit?: number; statusGroup?: 'upcoming' | 'past'; search?: string }) {
        if (!options?.page && !options?.limit && !options?.statusGroup && !options?.search) {
            return await this.eventRepository.find({
                where: { clubId },
                order: { date: 'ASC' }
            });
        }

        const page = Math.max(1, Number(options.page) || 1);
        const limit = Math.max(1, Number(options.limit) || 10);
        const skip = (page - 1) * limit;

        const qb = this.eventRepository.createQueryBuilder('event')
            .where('event.clubId = :clubId', { clubId });

        if (options.statusGroup === 'past') {
            qb.andWhere('(LOWER(event.status) = :finished OR LOWER(event.status) = :cancelled)', {
                finished: 'finalizado',
                cancelled: 'cancelado'
            });
            qb.orderBy('event.date', 'DESC');
        } else if (options.statusGroup === 'upcoming') {
            qb.andWhere('(event.status IS NULL OR (LOWER(event.status) != :finished AND LOWER(event.status) != :cancelled))', {
                finished: 'finalizado',
                cancelled: 'cancelado'
            });
            qb.orderBy('event.date', 'ASC');
        } else {
            qb.orderBy('event.date', 'ASC');
        }

        if (options.search && options.search.trim()) {
            qb.andWhere('(LOWER(event.name) LIKE :search OR LOWER(event.location) LIKE :search)', {
                search: `%${options.search.trim().toLowerCase()}%`
            });
        }

        qb.skip(skip).take(limit);

        const [items, total] = await qb.getManyAndCount();

        return {
            data: items,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit) || 1
            }
        };
    }

    async getById(id: string) {
        return await this.eventRepository.findOne({ where: { id } });
    }

    async create(data: Partial<Event>) {
        const event = this.eventRepository.create(data);
        return await this.eventRepository.save(event);
    }

    async update(id: string, data: Partial<Event>) {
        await this.eventRepository.update(id, data);
        return await this.getById(id);
    }

    async updateImage(id: string, imageUrl: string) {
        const event = await this.getById(id);
        if (event && event.imageUrl) {
            // Delete old image
            try {
                const filename = path.basename(event.imageUrl);
                const oldPath = path.join(__dirname, '../../../uploads/events', filename);
                await fs.unlink(oldPath);
            } catch (error) {
                console.error('Error deleting old image:', error);
            }
        }
        await this.eventRepository.update(id, { imageUrl });
        return await this.getById(id);
    }

    async delete(id: string) {
        const event = await this.getById(id);
        if (event && event.imageUrl) {
            try {
                const filename = path.basename(event.imageUrl);
                const oldPath = path.join(__dirname, '../../../uploads/events', filename);
                await fs.unlink(oldPath);
            } catch (error) {
                console.error('Error deleting image during event deletion:', error);
            }
        }
        // Also delete participations
        await this.participationRepository.delete({ eventId: id });
        return await this.eventRepository.delete(id);
    }

    async getClubParticipations(clubId: string) {
        return this.participationRepository.createQueryBuilder('p')
            .leftJoinAndSelect('p.event', 'event')
            .leftJoinAndSelect('p.student', 'student')
            .leftJoinAndSelect('student.user', 'user')
            .where('event.clubId = :clubId', { clubId })
            .orderBy('p.registrationDate', 'DESC')
            .getMany();
    }

    async getParticipations(eventId: string) {
        return await this.participationRepository.find({
            where: { eventId },
            relations: ['student', 'student.user'],
            order: { registrationDate: 'DESC' }
        });
    }

    async getStudentParticipations(studentId: string) {
        return await this.participationRepository.find({
            where: { studentId },
            relations: ['event'],
            order: { registrationDate: 'DESC' }
        });
    }

    async addParticipation(
        eventId: string, 
        studentId: string, 
        paymentStatus: string = 'pagado',
        extra?: { role?: string; category?: string; result?: string }
    ) {
        const existing = await this.participationRepository.findOne({
            where: { eventId, studentId }
        });
        if (existing) {
            throw new Error('El alumno ya está inscrito en este evento');
        }

        const participation = this.participationRepository.create({
            eventId,
            studentId,
            paymentStatus,
            role: extra?.role || 'Competidor',
            category: extra?.category,
            result: extra?.result
        });
        const saved = await this.participationRepository.save(participation);

        // Update takenSpots
        const count = await this.participationRepository.count({ where: { eventId } });
        await this.eventRepository.update(eventId, { takenSpots: count });

        return await this.participationRepository.findOne({
            where: { id: saved.id },
            relations: ['student', 'student.user', 'event']
        });
    }

    async updateParticipation(
        eventId: string, 
        participationId: string, 
        data: { paymentStatus?: string; category?: string; result?: string; role?: string }
    ) {
        await this.participationRepository.update({ id: participationId, eventId }, data);
        return await this.participationRepository.findOne({
            where: { id: participationId },
            relations: ['student', 'student.user', 'event']
        });
    }

    async removeParticipation(eventId: string, participationId: string) {
        await this.participationRepository.delete({ id: participationId, eventId });
        const count = await this.participationRepository.count({ where: { eventId } });
        await this.eventRepository.update(eventId, { takenSpots: count });
        return { success: true };
    }
}

