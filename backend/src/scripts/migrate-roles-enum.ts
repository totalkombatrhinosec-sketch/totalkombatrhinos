import 'dotenv/config';
import { Client } from 'pg';

const NEW_ROLES = ['CLUB_ADMIN', 'INSTRUCTOR', 'RECEPTIONIST'];

async function migrate() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        console.error('DATABASE_URL is not set');
        process.exit(1);
    }

    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false },
    });

    await client.connect();
    try {
        for (const role of NEW_ROLES) {
            await client.query(`ALTER TYPE users_role_enum ADD VALUE IF NOT EXISTS '${role}'`);
        }
        const res = await client.query('SELECT unnest(enum_range(NULL::users_role_enum)) AS role');
        console.log('ROLES_IN_DB:', res.rows.map((r) => r.role));
    } finally {
        await client.end();
    }
}

migrate().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
});
