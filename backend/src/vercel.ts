import 'reflect-metadata';
import express, { type Request, type Response, type NextFunction } from 'express';
import { AppDataSource } from './config/database.config';
import app from './expressApp';

const vercelApp = express();

let initPromise: Promise<void> | null = null;

const ensureDatabaseReady = async () => {
    if (AppDataSource.isInitialized) return;
    if (!initPromise) {
        initPromise = AppDataSource.initialize()
            .then(() => undefined)
            .catch((err: any) => {
                initPromise = null;
                throw err;
            });
    }
    await initPromise;
};

vercelApp.use(async (req: Request, res: Response, next: NextFunction) => {
    try {
        await ensureDatabaseReady();
        return app(req, res, next);
    } catch (error: any) {
        console.error('Vercel Express DB init error:', error);
        return res.status(req.url?.startsWith('/api/health') ? 200 : 500).json({
            success: false,
            message: 'Backend database initialization failed',
            error: error?.message || String(error),
            hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
            dbType: process.env.DB_TYPE || 'postgres',
        });
    }
});

export default vercelApp;
