import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';

async function run() {
    await AppDataSource.initialize();
    const dbType = AppDataSource.options.type;
    console.log(`Connected to DB (${dbType}). Running attendance classGroupId migration...`);

    const runner = AppDataSource.createQueryRunner();
    try {
        if (dbType === 'postgres') {
            await runner.query(`ALTER TABLE "attendance" ADD COLUMN IF NOT EXISTS "classGroupId" uuid NULL`);
            await runner.query(`CREATE INDEX IF NOT EXISTS "IDX_attendance_club_date_classGroup" ON "attendance" ("clubId", "date", "classGroupId")`);
        } else {
            try {
                await runner.query(`ALTER TABLE attendance ADD COLUMN classGroupId VARCHAR(36) NULL`);
            } catch (err: any) {
                if (err?.code !== 'ER_DUP_FIELDNAME') throw err;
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
