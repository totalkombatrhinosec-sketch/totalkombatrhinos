import { AppDataSource } from '../../config/database.config';
import { Event } from '../../entities/event.entity';
import { EventParticipation } from '../../entities/event-participation.entity';
import { Payment, PaymentStatus } from '../../entities/payment.entity';
import fs from 'fs/promises';
import path from 'path';

export class EventsService {
    private eventRepository = AppDataSource.getRepository(Event);
    private participationRepository = AppDataSource.getRepository(EventParticipation);
    private paymentRepository = AppDataSource.getRepository(Payment);

    private normalizeStatus(status?: string): string {
        return (status || 'pendiente').trim().toLowerCase() === 'pagado' ? 'pagado' : 'pendiente';
    }

    private computeFinancials(event: Event) {
        const price = Math.max(0, Number(event.price || 0));
        const rawExternal = Math.max(0, Number(event.externalCost || 0));
        const passThroughAmount = Math.min(rawExternal, price);
        const clubProfit = Math.max(0, Number((price - passThroughAmount).toFixed(2)));
        return { price, passThroughAmount, clubProfit };
    }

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
        const payload = { ...data };
        if (payload.price !== undefined) payload.price = Math.max(0, Number(payload.price) || 0);
        if (payload.externalCost !== undefined) payload.externalCost = Math.max(0, Number(payload.externalCost) || 0);
        const event = this.eventRepository.create(payload);
        return await this.eventRepository.save(event);
    }

    async update(id: string, data: Partial<Event>) {
        const payload = { ...data };
        if (payload.price !== undefined) payload.price = Math.max(0, Number(payload.price) || 0);
        if (payload.externalCost !== undefined) payload.externalCost = Math.max(0, Number(payload.externalCost) || 0);
        await this.eventRepository.update(id, payload);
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
        extra?: { role?: string; category?: string; result?: string; paymentMethod?: string }
    ) {
        const existing = await this.participationRepository.findOne({
            where: { eventId, studentId }
        });
        if (existing) {
            throw new Error('El alumno ya está inscrito en este evento');
        }

        const event = await this.eventRepository.findOne({ where: { id: eventId } });
        if (!event) {
            throw new Error('Evento no encontrado');
        }

        const normalizedStatus = this.normalizeStatus(paymentStatus);
        const isPaid = normalizedStatus === 'pagado';
        const { price, passThroughAmount, clubProfit } = this.computeFinancials(event);

        const savedId = await AppDataSource.transaction(async (manager) => {
            let paymentId: string | null = null;

            if (price > 0) {
                const payment = manager.create(Payment, {
                    studentId,
                    clubId: event.clubId,
                    amount: price,
                    passThroughAmount,
                    concept: `Evento: ${event.name}`,
                    category: 'EVENT',
                    eventId: event.id,
                    status: isPaid ? PaymentStatus.PAID : PaymentStatus.PENDING,
                    dueDate: event.date || new Date(),
                    paidAt: isPaid ? new Date() : (null as any),
                    method: isPaid ? (extra?.paymentMethod || 'CASH') : (null as any),
                    pointsEarned: 0,
                });
                const savedPayment = await manager.save(Payment, payment);
                paymentId = savedPayment.id;
            }

            const participation = manager.create(EventParticipation, {
                eventId,
                studentId,
                paymentStatus: normalizedStatus,
                paymentId,
                amountPaid: price,
                clubProfit,
                role: extra?.role || 'Competidor',
                category: extra?.category,
                result: extra?.result
            });
            const saved = await manager.save(EventParticipation, participation);

            const count = await manager.count(EventParticipation, { where: { eventId } });
            await manager.update(Event, eventId, { takenSpots: count });

            return saved.id;
        });

        return await this.participationRepository.findOne({
            where: { id: savedId },
            relations: ['student', 'student.user', 'event']
        });
    }

    async updateParticipation(
        eventId: string, 
        participationId: string, 
        data: { paymentStatus?: string; paymentMethod?: string; category?: string; result?: string; role?: string }
    ) {
        const participation = await this.participationRepository.findOne({
            where: { id: participationId, eventId }
        });
        if (!participation) {
            throw new Error('Inscripción no encontrada');
        }

        const event = await this.eventRepository.findOne({ where: { id: eventId } });

        await AppDataSource.transaction(async (manager) => {
            const updatePayload: Partial<EventParticipation> = {};
            if (data.category !== undefined) updatePayload.category = data.category;
            if (data.result !== undefined) updatePayload.result = data.result;
            if (data.role !== undefined) updatePayload.role = data.role;

            if (data.paymentStatus !== undefined) {
                const normalizedStatus = this.normalizeStatus(data.paymentStatus);
                const isPaid = normalizedStatus === 'pagado';
                updatePayload.paymentStatus = normalizedStatus;

                if (participation.paymentId) {
                    const payment = await manager.findOne(Payment, { where: { id: participation.paymentId } });
                    if (payment) {
                        payment.status = isPaid ? PaymentStatus.PAID : PaymentStatus.PENDING;
                        payment.paidAt = isPaid ? (payment.paidAt || new Date()) : (null as any);
                        if (isPaid && data.paymentMethod) {
                            payment.method = data.paymentMethod;
                        } else if (!isPaid) {
                            payment.method = null as any;
                        }
                        await manager.save(Payment, payment);
                    }
                } else if (event && Number(event.price || 0) > 0) {
                    const { price, passThroughAmount, clubProfit } = this.computeFinancials(event);
                    const payment = manager.create(Payment, {
                        studentId: participation.studentId,
                        clubId: event.clubId,
                        amount: price,
                        passThroughAmount,
                        concept: `Evento: ${event.name}`,
                        category: 'EVENT',
                        eventId: event.id,
                        status: isPaid ? PaymentStatus.PAID : PaymentStatus.PENDING,
                        dueDate: event.date || new Date(),
                        paidAt: isPaid ? new Date() : (null as any),
                        method: isPaid ? (data.paymentMethod || 'CASH') : (null as any),
                        pointsEarned: 0,
                    });
                    const savedPayment = await manager.save(Payment, payment);
                    updatePayload.paymentId = savedPayment.id;
                    updatePayload.amountPaid = price;
                    updatePayload.clubProfit = clubProfit;
                }
            }

            if (Object.keys(updatePayload).length > 0) {
                await manager.update(EventParticipation, { id: participationId, eventId }, updatePayload);
            }
        });

        return await this.participationRepository.findOne({
            where: { id: participationId },
            relations: ['student', 'student.user', 'event']
        });
    }

    async removeParticipation(eventId: string, participationId: string) {
        await AppDataSource.transaction(async (manager) => {
            const existing = await manager.findOne(EventParticipation, {
                where: { id: participationId, eventId }
            });
            await manager.delete(EventParticipation, { id: participationId, eventId });
            if (existing?.paymentId) {
                await manager.delete(Payment, { id: existing.paymentId });
            }
            const count = await manager.count(EventParticipation, { where: { eventId } });
            await manager.update(Event, eventId, { takenSpots: count });
        });
        return { success: true };
    }
}

