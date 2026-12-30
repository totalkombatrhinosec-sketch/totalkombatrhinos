import { Request, Response } from 'express';
import { EventsService } from './events.service';
import { AppDataSource } from '../../config/database.config';
import { Student } from '../../entities/student.entity';
import { UserRole } from '../../entities/user.entity';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';

export class EventsController {
    private service: EventsService;

    constructor() {
        this.service = new EventsService();
    }

    getAll = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user?.clubId || req.query.clubId;
            if (!clubId) return res.status(400).json({ message: 'clubId is required' });
            
            const { page, limit, statusGroup, search } = req.query;
            const events = await this.service.getAll(clubId as string, {
                page: page ? Number(page) : undefined,
                limit: limit ? Number(limit) : undefined,
                statusGroup: statusGroup as any,
                search: search as string
            });
            res.json(events);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener eventos' });
        }
    };

    private async verifyEventClub(eventId: string, req: Request, res: Response): Promise<any | null> {
        const event = await this.service.getById(eventId);
        if (!event) {
            res.status(404).json({ message: 'Evento no encontrado' });
            return null;
        }
        const userClubId = (req as any).user?.clubId;
        if (userClubId && event.clubId && event.clubId !== userClubId) {
            res.status(403).json({ message: 'No tienes permisos para acceder a este evento' });
            return null;
        }
        return event;
    }

    getById = async (req: Request, res: Response) => {
        try {
            const event = await this.verifyEventClub(req.params.id as string, req, res);
            if (!event) return;
            res.json(event);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener el evento' });
        }
    };

    create = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user?.clubId || req.body.clubId;
            if (!clubId) return res.status(400).json({ message: 'clubId es requerido' });
            const newEvent = await this.service.create({ ...req.body, clubId });
            res.status(201).json(newEvent);
        } catch (error) {
            res.status(500).json({ message: 'Error al crear evento' });
        }
    };

    update = async (req: Request, res: Response) => {
        try {
            const event = await this.verifyEventClub(req.params.id as string, req, res);
            if (!event) return;
            const updated = await this.service.update(req.params.id as string, req.body);
            res.json(updated);
        } catch (error) {
            res.status(500).json({ message: 'Error al actualizar evento' });
        }
    };

    delete = async (req: Request, res: Response) => {
        try {
            const event = await this.verifyEventClub(req.params.id as string, req, res);
            if (!event) return;
            await this.service.delete(req.params.id as string);
            res.status(204).send();
        } catch (error) {
            res.status(500).json({ message: 'Error al eliminar evento' });
        }
    };

    uploadImage = async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                return res.status(400).json({ message: 'No se subió ninguna imagen' });
            }

            const eventId = req.params.id as string;

            // Check if event exists and belongs to user's club
            const event = await this.verifyEventClub(eventId, req, res);
            if (!event) return;

            let imageUrl: string;
            if (process.env.VERCEL) {
                let outBuffer = req.file.buffer;
                let mime = 'image/webp';
                try {
                    // eslint-disable-next-line @typescript-eslint/no-var-requires
                    const sharp = require('sharp');
                    outBuffer = await sharp(req.file.buffer)
                        .resize({ height: 500, withoutEnlargement: true })
                        .webp({ quality: 80 })
                        .toBuffer();
                } catch {
                    mime = req.file.mimetype || 'image/jpeg';
                }
                imageUrl = `data:${mime};base64,${outBuffer.toString('base64')}`;
            } else {
                const uploadsDir = path.join(__dirname, '../../../uploads/events');

                // Ensure directory exists
                try {
                    await fs.access(uploadsDir);
                } catch {
                    await fs.mkdir(uploadsDir, { recursive: true });
                }

                const filename = `${eventId}-${crypto.randomBytes(4).toString('hex')}.webp`;
                const filePath = path.join(uploadsDir, filename);

                // Process image with sharp (lazy-load so serverless never crashes at startup)
                try {
                    // eslint-disable-next-line @typescript-eslint/no-var-requires
                    const sharp = require('sharp');
                    await sharp(req.file.buffer)
                        .resize({ height: 500, withoutEnlargement: true })
                        .webp({ quality: 80 })
                        .toFile(filePath);
                } catch {
                    await fs.writeFile(filePath, req.file.buffer);
                }

                imageUrl = `/uploads/events/${filename}`;
            }
            
            // Update in DB (which also cleans up old image)
            const updatedEvent = await this.service.updateImage(eventId, imageUrl);

            res.json(updatedEvent);
        } catch (error) {
            console.error('Error uploading image:', error);
            res.status(500).json({ message: 'Error al subir y procesar la imagen' });
        }
    };

    getClubParticipations = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user?.clubId;
            if (!clubId) return res.status(400).json({ message: 'clubId is required' });
            const list = await this.service.getClubParticipations(clubId);
            res.json(list);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener inscripciones del club' });
        }
    };

    getParticipations = async (req: Request, res: Response) => {
        try {
            const eventId = req.params.id as string;
            const event = await this.verifyEventClub(eventId, req, res);
            if (!event) return;
            const participations = await this.service.getParticipations(eventId);
            res.json(participations);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener inscripciones del evento' });
        }
    };

    getStudentParticipations = async (req: Request, res: Response) => {
        try {
            const studentId = req.params.studentId as string;
            const user = (req as any).user;
            const student = await AppDataSource.getRepository(Student).findOne({
                where: { id: studentId, clubId: user.clubId }
            });
            if (!student) {
                return res.status(404).json({ message: 'Alumno no encontrado en este club' });
            }
            if (user.role === UserRole.STUDENT_PARENT && student.userId !== user.userId) {
                return res.status(403).json({ message: 'No tienes permiso para ver las inscripciones de este alumno' });
            }
            const participations = await this.service.getStudentParticipations(studentId);
            res.json(participations);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener eventos del alumno' });
        }
    };

    getMyParticipations = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const student = await AppDataSource.getRepository(Student).findOne({
                where: { userId: user.userId, clubId: user.clubId }
            });
            if (!student) {
                return res.json([]);
            }
            const participations = await this.service.getStudentParticipations(student.id);
            return res.json(participations);
        } catch (error) {
            return res.status(500).json({ message: 'Error al obtener tus inscripciones a eventos' });
        }
    };

    registerSelf = async (req: Request, res: Response) => {
        try {
            const eventId = req.params.id as string;
            const event = await this.verifyEventClub(eventId, req, res);
            if (!event) return;

            const user = (req as any).user;
            const student = await AppDataSource.getRepository(Student).findOne({
                where: { userId: user.userId, clubId: event.clubId }
            });
            if (!student) {
                return res.status(404).json({ message: 'Perfil de alumno no encontrado en este club' });
            }

            const participation = await this.service.addParticipation(eventId, student.id, 'pendiente', {
                role: req.body?.role || 'Competidor',
                category: req.body?.category,
            });
            return res.status(201).json(participation);
        } catch (error: any) {
            return res.status(400).json({ message: error.message || 'Error al inscribirse al evento' });
        }
    };

    addParticipation = async (req: Request, res: Response) => {
        try {
            const eventId = req.params.id as string;
            const event = await this.verifyEventClub(eventId, req, res);
            if (!event) return;

            const { studentId, paymentStatus, paymentMethod, role, category, result } = req.body;
            if (!studentId) {
                return res.status(400).json({ message: 'studentId es requerido' });
            }

            const student = await AppDataSource.getRepository(Student).findOne({
                where: { id: studentId, clubId: event.clubId }
            });
            if (!student) {
                return res.status(404).json({ message: 'Alumno no encontrado en este club' });
            }

            const participation = await this.service.addParticipation(eventId, studentId, paymentStatus, {
                role,
                category,
                result,
                paymentMethod,
            });
            res.status(201).json(participation);
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al inscribir al alumno' });
        }
    };

    updateParticipation = async (req: Request, res: Response) => {
        try {
            const eventId = req.params.id as string;
            const event = await this.verifyEventClub(eventId, req, res);
            if (!event) return;

            const participationId = req.params.participationId as string;
            const { paymentStatus, paymentMethod, category, result, role } = req.body;

            const updated = await this.service.updateParticipation(eventId, participationId, {
                paymentStatus,
                paymentMethod,
                category,
                result,
                role
            });
            res.json(updated);
        } catch (error) {
            res.status(500).json({ message: 'Error al actualizar inscripción' });
        }
    };

    removeParticipation = async (req: Request, res: Response) => {
        try {
            const eventId = req.params.id as string;
            const event = await this.verifyEventClub(eventId, req, res);
            if (!event) return;

            const participationId = req.params.participationId as string;
            await this.service.removeParticipation(eventId, participationId);
            res.status(204).send();
        } catch (error) {
            res.status(500).json({ message: 'Error al eliminar inscripción' });
        }
    };
}

