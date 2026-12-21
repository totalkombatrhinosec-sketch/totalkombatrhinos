import 'reflect-metadata';
import type { Request, Response } from 'express';
import { AppDataSource } from '../src/config/database.config';
import app from '../src/app';

let initPromise: Promise<void> | null = null;

const ensureDatabaseReady = async () => {
    if (AppDataSource.isInitialized) return;
    if (!initPromise) {
        initPromise = AppDataSource.initialize()
            .then(() => undefined)
            .catch((err) => {
                initPromise = null;
                throw err;
            });
    }
    await initPromise;
};

export default async function handler(req: Request, res: Response) {
    try {
        await ensureDatabaseReady();
        return app(req, res);
    } catch (error: any) {
        console.error('Vercel handler DB init error:', error);
        if (req.url?.startsWith('/api/health')) {
            return res.status(200).json({
                success: false,
                message: 'API running, database connection failed',
                dbError: error?.message || 'Unknown database error',
                hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
                dbType: process.env.DB_TYPE || 'postgres',
            });
        }
        return res.status(500).json({
            success: false,
            message: 'Database connection error',
            detail: error?.message || 'Could not initialize database connection',
        });
    }
}
