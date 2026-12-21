import express, { type Request, type Response, type NextFunction } from 'express';

const vercelApp = express();

let initPromise: Promise<void> | null = null;
let cachedApp: any = null;
let cachedDataSource: any = null;

const getAppAndDb = async () => {
    if (!cachedApp || !cachedDataSource) {
        await import('reflect-metadata');
        const dbMod = await import('./config/database.config');
        const appMod = await import('./app');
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

vercelApp.use(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const app = await getAppAndDb();
        return app(req, res, next);
    } catch (error: any) {
        console.error('Vercel Express startup error:', error);
        return res.status(req.url?.startsWith('/api/health') ? 200 : 500).json({
            success: false,
            message: 'Backend initialization failed',
            error: error?.message || String(error),
            hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
            dbType: process.env.DB_TYPE || 'postgres',
        });
    }
});

export default vercelApp;
