import dotenv from 'dotenv';
dotenv.config();

const dbType = (process.env.DB_TYPE === 'mysql' ? 'mysql' : 'postgres') as 'postgres' | 'mysql';
const defaultPort = dbType === 'mysql' ? '3306' : '5432';

export const envConfig = {
    port: parseInt(process.env.PORT || '4000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',

    db: {
        type: dbType,
        url: process.env.DATABASE_URL || '',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || defaultPort, 10),
        username: process.env.DB_USERNAME || (dbType === 'mysql' ? 'root' : 'postgres'),
        password: process.env.DB_PASSWORD || '',
        name: process.env.DB_NAME || 'taekwondo_saas',
        ssl: process.env.DB_SSL === 'true' || Boolean(process.env.DATABASE_URL),
    },

    jwt: {
        secret: process.env.JWT_SECRET || 'default-secret',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
        expiresIn: process.env.JWT_EXPIRES_IN || '15m',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },

    frontendUrl:
        process.env.FRONTEND_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : process.env.VERCEL_URL
              ? `https://${process.env.VERCEL_URL}`
              : 'http://localhost:5173'),

    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),
};
