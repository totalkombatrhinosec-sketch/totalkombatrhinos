import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';

async function run() {
    await AppDataSource.initialize();
    const dbType = AppDataSource.options.type;
    console.log(`Connected to DB (${dbType}). Running events-finances migration...`);

    const runner = AppDataSource.createQueryRunner();
    try {
        if (dbType === 'postgres') {
            await runner.query(`ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "externalCost" numeric(10,2) NOT NULL DEFAULT 0`);
            await runner.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "passThroughAmount" numeric(10,2) NOT NULL DEFAULT 0`);
            await runner.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "concept" varchar NULL DEFAULT 'Mensualidad'`);
            await runner.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "category" varchar NULL DEFAULT 'MEMBERSHIP'`);
            await runner.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "eventId" uuid NULL`);
            await runner.query(`ALTER TABLE "event_participations" ADD COLUMN IF NOT EXISTS "paymentId" uuid NULL`);
            await runner.query(`ALTER TABLE "event_participations" ADD COLUMN IF NOT EXISTS "amountPaid" numeric(10,2) NULL`);
            await runner.query(`ALTER TABLE "event_participations" ADD COLUMN IF NOT EXISTS "clubProfit" numeric(10,2) NULL`);
        } else {
            // MySQL fallback (ignore duplicate column errors)
            const alters = [
                `ALTER TABLE events ADD COLUMN externalCost DECIMAL(10,2) NOT NULL DEFAULT 0`,
                `ALTER TABLE payments ADD COLUMN passThroughAmount DECIMAL(10,2) NOT NULL DEFAULT 0`,
                `ALTER TABLE payments ADD COLUMN concept VARCHAR(255) NULL DEFAULT 'Mensualidad'`,
                `ALTER TABLE payments ADD COLUMN category VARCHAR(50) NULL DEFAULT 'MEMBERSHIP'`,
                `ALTER TABLE payments ADD COLUMN eventId VARCHAR(36) NULL`,
                `ALTER TABLE event_participations ADD COLUMN paymentId VARCHAR(36) NULL`,
                `ALTER TABLE event_participations ADD COLUMN amountPaid DECIMAL(10,2) NULL`,
                `ALTER TABLE event_participations ADD COLUMN clubProfit DECIMAL(10,2) NULL`,
            ];
            for (const sql of alters) {
                try {
                    await runner.query(sql);
                } catch (err: any) {
                    if (err?.code !== 'ER_DUP_FIELDNAME') throw err;
                }
            }
        }
        console.log('Migration completed successfully.');
    } finally {
        await runner.release();
        await AppDataSource.destroy();
    }
}

run().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
});
