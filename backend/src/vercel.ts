import 'reflect-metadata';
import type { Request, Response } from 'express';
import { AppDataSource } from './config/database.config';
import app from './app';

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
        console.error('Vercel handler fatal error:', error);
        return res.status(req.url?.startsWith('/api/health') ? 200 : 500).json({
            success: false,
            message: 'Backend initialization failed',
            error: error?.message || String(error),
            hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
            dbType: process.env.DB_TYPE || 'postgres',
        });
    }
}
