import 'reflect-metadata';
import express from 'express';
import compression from 'compression';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import { envConfig } from './config/env.config';
import { errorHandler } from './middlewares/error-handler.middleware';
import { generalRateLimiter } from './middlewares/rate-limit.middleware';
import authRouter from './modules/auth/auth.router';
import pointsRouter from './modules/points/points.router';
import rankingRouter from './modules/ranking/ranking.router';
import clubsRouter from './modules/clubs/clubs.router';
import beltsRouter from './modules/belts/belts.router';
import studentsRouter from './modules/students/students.router';
import attendanceRouter from './modules/attendance/attendance.router';
import paymentsRouter from './modules/payments/payments.router';
import productsRouter from './modules/ecommerce/products.router';
import ecommerceRouter from './modules/ecommerce/ecommerce.router';
import ordersRouter from './modules/orders/orders.router';
import equipmentRouter from './modules/equipment/equipment.router';
import coursesRouter from './modules/courses/courses.router';
import enrollmentsRouter from './modules/enrollments/enrollments.router';
import certificatesRouter from './modules/certificates/certificates.router';
import notificationsRouter from './modules/notifications/notifications.router';
import analyticsRouter from './modules/analytics/analytics.router';
import uploadRouter from './modules/upload/upload.router';
import taekwondoRouter from './modules/taekwondo/taekwondo.router';
import classesRouter from './modules/classes/classes.router';
import schedulesRouter from './modules/schedules/schedules.router';
import eventsRouter from './modules/events/events.router';
import expensesRouter from './modules/expenses/expenses.router';
import communicationRouter from './modules/communication/communication.router';
import usersRouter from './modules/users/users.router';
import subscriptionsRouter from './modules/subscriptions/subscriptions.router';

const app = express();

// ─── SECURITY & COMPRESSION MIDDLEWARE ────────────────────────
app.use(compression());
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(
    cors({
        origin: envConfig.frontendUrl,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

// ─── PARSING MIDDLEWARE ───────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── STATIC FILES ─────────────────────────────────────────────
const staticCorsHeaders = (_res: express.Response) => {
    _res.setHeader('Access-Control-Allow-Origin', envConfig.frontendUrl);
    _res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
};
const staticOptions = {
    maxAge: '7d',
    etag: true,
    lastModified: true,
    setHeaders: staticCorsHeaders,
};
const uploadsRoot = process.env.VERCEL ? '/tmp/uploads' : path.join(__dirname, '../uploads');
app.use('/uploads/documents', express.static(path.join(uploadsRoot, 'documents'), staticOptions));
app.use('/uploads/events', express.static(path.join(uploadsRoot, 'events'), staticOptions));
app.use('/uploads', express.static(uploadsRoot, staticOptions));

// ─── HEALTH CHECK ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'TKD SaaS API is running',
        timestamp: new Date().toISOString(),
    });
});

// ─── RATE LIMITING ────────────────────────────────────────────
app.use('/api', generalRateLimiter);

// ─── ROUTES ───────────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/points', pointsRouter);
app.use('/api/ranking', rankingRouter);
app.use('/api/clubs', clubsRouter);
app.use('/api/belts', beltsRouter);
app.use('/api/students', studentsRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/products', productsRouter);
app.use('/api/ecommerce', ecommerceRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/equipment', equipmentRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/enrollments', enrollmentsRouter);
app.use('/api/certificates', certificatesRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/taekwondo', taekwondoRouter);
app.use('/api/classes', classesRouter);
app.use('/api/schedules', schedulesRouter);
app.use('/api/events', eventsRouter);
app.use('/api/expenses', expensesRouter);
app.use('/api/communication', communicationRouter);
app.use('/api/users', usersRouter);
app.use('/api/subscriptions', subscriptionsRouter);

// ─── ERROR HANDLER ────────────────────────────────────────────
app.use(errorHandler);

export default app;
