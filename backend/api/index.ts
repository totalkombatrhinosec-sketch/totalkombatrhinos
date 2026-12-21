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
    await ensureDatabaseReady();
    return app(req, res);
}
