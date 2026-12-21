
import { AppDataSource } from '../../config/database.config';
import { Order, OrderStatus } from '../../entities/order.entity';
import { OrderItem } from '../../entities/order-item.entity';
import { Product } from '../../entities/product.entity';
import { Student } from '../../entities/student.entity';
import { StudentEquipment, EquipmentStatus } from '../../entities/student-equipment.entity';
import { PointsService } from '../points/points.service';
import { PointTransactionType } from '../../entities/point-transaction.entity';
import { CreateOrderDto } from './orders.dto';
import { AppError } from '../../utils/app-error';
import { LessThan } from 'typeorm';

export class OrdersService {
    private orderRepo = AppDataSource.getRepository(Order);
    private productRepo = AppDataSource.getRepository(Product);
    private studentRepo = AppDataSource.getRepository(Student);
    private equipmentRepo = AppDataSource.getRepository(StudentEquipment);
    private pointsService = new PointsService();

    async create(data: CreateOrderDto, clubId: string): Promise<Order> {
        if (!Array.isArray(data.items) || data.items.length === 0) {
            throw new AppError('Order items are required', 400);
        }

        return await AppDataSource.transaction(async (manager) => {
            // Verify student in club
            const student = await manager.findOne(Student, { where: { id: data.studentId, clubId } });
            if (!student) throw new AppError('Student not found', 404);

            let totalAmount = 0;
            const itemsToSave: OrderItem[] = [];

            for (const itemDto of data.items) {
                const qty = Number(itemDto.quantity);
                if (!Number.isInteger(qty) || qty <= 0) {
                    throw new AppError('Invalid item quantity', 400);
                }

                const product = await manager.findOne(Product, { where: { id: itemDto.productId, clubId } });
                if (!product) throw new AppError(`Product ${itemDto.productId} not found`, 404);

                if (product.stock < qty) {
                    throw new AppError(`Insufficient stock for ${product.name}`, 400);
                }

                // Deduct stock
                product.stock -= qty;
                await manager.save(product);

                const orderItem = manager.create(OrderItem, {
                    product,
                    quantity: qty,
                    price: product.price
                });

                // Note: price is decimal string in JS usually from TypeORM, cast to number for calc
                totalAmount += Number(product.price) * qty;
                itemsToSave.push(orderItem);
            }

            const order = manager.create(Order, {
                student,
                clubId,
                totalAmount,
                status: OrderStatus.PENDING,
                items: itemsToSave
            });

            return await manager.save(order);
        });
    }

    async confirmPayment(id: string, clubId: string): Promise<Order> {
        return await AppDataSource.transaction(async (manager) => {
            const order = await manager.findOne(Order, {
                where: { id, clubId },
                relations: ['student']
            });

            if (!order) throw new AppError('Order not found', 404);
            if (order.status !== OrderStatus.PENDING) throw new AppError('Order cannot be paid', 400);

            order.status = OrderStatus.PAID;
            await manager.save(order);

            // Points Logic: 1 point per $10
            const points = Math.floor(Number(order.totalAmount) / 10);
            if (points > 0) {
                await this.pointsService.addPoints(
                    order.studentId,
                    clubId,
                    PointTransactionType.STORE_PURCHASE,
                    points,
                    manager // Ideally pass manager to propagate transaction context if points service supported it.
                );
            }

            return order;
        });
    }

    async deliverOrder(id: string, clubId: string): Promise<Order> {
        return await AppDataSource.transaction(async (manager) => {
            const order = await manager.findOne(Order, {
                where: { id, clubId },
                relations: ['items', 'items.product']
            });

            if (!order) throw new AppError('Order not found', 404);
            if (order.status !== OrderStatus.PAID) throw new AppError('Order must be PAID before delivery', 400);

            order.status = OrderStatus.DELIVERED;
            await manager.save(order);

            // Equipment Logic
            const now = new Date();
            for (const item of order.items) {
                // If product is equipment (logic: category check or future flag)
                // Assuming all products can be tracked or using a flag if implemented
                if (item.product.renewalPeriodMonths || item.product.isOfficialEquipment) {
                    // Register equipment
                    for (let i = 0; i < item.quantity; i++) {
                        let renewalDate = null;
                        if (item.product.renewalPeriodMonths) {
                            const d = new Date(now);
                            d.setMonth(d.getMonth() + item.product.renewalPeriodMonths);
                            renewalDate = d;
                        }

                        const equipment = manager.create(StudentEquipment, {
                            studentId: order.studentId,
                            clubId,
                            productId: item.product.id,
                            purchaseDate: now,
                            renewalDate: renewalDate || undefined,
                            status: EquipmentStatus.ACTIVE
                        });
                        await manager.save(equipment);
                    }
                }
            }

            return order;
        });
    }

    async findAll(clubId: string, page: number = 1, limit: number = 10, studentId?: string) {
        const query = this.orderRepo.createQueryBuilder('order')
            .leftJoinAndSelect('order.student', 'student')
            .leftJoinAndSelect('student.user', 'user')
            .leftJoinAndSelect('order.items', 'items')
            .where('order.clubId = :clubId', { clubId });

        if (studentId) {
            query.andWhere('order.studentId = :studentId', { studentId });
        }

        const [data, total] = await query
            .orderBy('order.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }
}
