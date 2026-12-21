import 'reflect-metadata';
import type { Request, Response } from 'express';

let initPromise: Promise<void> | null = null;
let cachedApp: any = null;
let cachedDataSource: any = null;

const getAppAndDb = async () => {
    if (!cachedApp || !cachedDataSource) {
        const dbMod = await import('../src/config/database.config');
        const appMod = await import('../src/app');
        cachedDataSource = dbMod.AppDataSource;
        cachedApp = appMod.default;
    }

    if (!cachedDataSource.isInitialized) {
        if (!initPromise) {
            initPromise = cachedDataSource
                .initialize()
                .then(() => undefined)
                .catch((err: any) => {
                    initPromise = null;
                    throw err;
                });
        }
        await initPromise;
    }

    return cachedApp;
};

export default async function handler(req: Request, res: Response) {
    try {
        const app = await getAppAndDb();
        return app(req, res);
    } catch (error: any) {
        console.error('Vercel handler fatal error:', error);
        return res.status(req.url?.startsWith('/api/health') ? 200 : 500).json({
            success: false,
            message: 'Backend initialization failed',
            error: error?.message || String(error),
            stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined,
            hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
            dbType: process.env.DB_TYPE || 'postgres',
        });
    }
}
