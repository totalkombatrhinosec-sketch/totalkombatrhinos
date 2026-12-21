import { DataSource, DataSourceOptions } from 'typeorm';
import { envConfig } from './env.config';
import { Attendance } from '../entities/attendance.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { BeltPromotion } from '../entities/belt-promotion.entity';
import { Belt } from '../entities/belt.entity';
import { Certificate } from '../entities/certificate.entity';
import { ClassGroup } from '../entities/class-group.entity';
import { ClassSchedule } from '../entities/class-schedule.entity';
import { Club } from '../entities/club.entity';
import { CommunicationCampaign, MessageTemplate } from '../entities/communication.entity';
import { Course } from '../entities/course.entity';
import { Enrollment } from '../entities/enrollment.entity';
import { EventParticipation } from '../entities/event-participation.entity';
import { Event } from '../entities/event.entity';
import { Exam } from '../entities/exam.entity';
import { Expense } from '../entities/expense.entity';
import { Instructor } from '../entities/instructor.entity';
import { MembershipPlan } from '../entities/membership-plan.entity';
import { Notification } from '../entities/notification.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Order } from '../entities/order.entity';
import { Payment } from '../entities/payment.entity';
import { PointTransaction } from '../entities/point-transaction.entity';
import { Product } from '../entities/product.entity';
import { RefreshToken } from '../entities/refresh-token.entity';
import { ScheduleTemplate } from '../entities/schedule-template.entity';
import { StoreSettings } from '../entities/store-settings.entity';
import { StudentClassGroup } from '../entities/student-class-group.entity';
import { StudentDocument } from '../entities/student-document.entity';
import { StudentEquipment } from '../entities/student-equipment.entity';
import { StudentMembership } from '../entities/student-membership.entity';
import { StudentNote } from '../entities/student-note.entity';
import { Student } from '../entities/student.entity';
import { Subscription } from '../entities/subscription.entity';
import { User } from '../entities/user.entity';

const isVercel = Boolean(process.env.VERCEL);

const ENTITIES = [
    Attendance,
    AuditLog,
    BeltPromotion,
    Belt,
    Certificate,
    ClassGroup,
    ClassSchedule,
    Club,
    CommunicationCampaign,
    MessageTemplate,
    Course,
    Enrollment,
    EventParticipation,
    Event,
    Exam,
    Expense,
    Instructor,
    MembershipPlan,
    Notification,
    OrderItem,
    Order,
    Payment,
    PointTransaction,
    Product,
    RefreshToken,
    ScheduleTemplate,
    StoreSettings,
    StudentClassGroup,
    StudentDocument,
    StudentEquipment,
    StudentMembership,
    StudentNote,
    Student,
    Subscription,
    User,
];

const baseConfig = {
    synchronize: process.env.DB_SYNCHRONIZE === 'true' || (envConfig.nodeEnv === 'development' && !isVercel),
    logging: process.env.DB_LOGGING === 'true' ? true : (['error'] as ('error')[]),
    entities: ENTITIES,
    migrations: [],
    subscribers: [],
};

const dataSourceOptions: DataSourceOptions =
    envConfig.db.type === 'mysql'
        ? {
              type: 'mysql',
              ...(envConfig.db.url
                  ? { url: envConfig.db.url }
                  : {
                        host: envConfig.db.host,
                        port: envConfig.db.port,
                        username: envConfig.db.username,
                        password: envConfig.db.password,
                        database: envConfig.db.name,
                    }),
              charset: 'utf8mb4',
              ssl: envConfig.db.ssl ? { rejectUnauthorized: false } : undefined,
              extra: {
                  connectionLimit: isVercel ? 5 : 15,
              },
              ...baseConfig,
          }
        : {
              type: 'postgres',
              ...(envConfig.db.url
                  ? { url: envConfig.db.url }
                  : {
                        host: envConfig.db.host,
                        port: envConfig.db.port,
                        username: envConfig.db.username,
                        password: envConfig.db.password,
                        database: envConfig.db.name,
                    }),
              ssl: envConfig.db.ssl ? { rejectUnauthorized: false } : false,
              extra: {
                  max: isVercel ? 5 : 15,
                  min: isVercel ? 0 : 2,
                  idleTimeoutMillis: 30000,
                  connectionTimeoutMillis: 10000,
              },
              ...baseConfig,
          };

export const AppDataSource = new DataSource(dataSourceOptions);
