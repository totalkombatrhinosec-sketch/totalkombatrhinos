import { DataSource, DataSourceOptions } from 'typeorm';
import { envConfig } from './env.config';

const isVercel = Boolean(process.env.VERCEL);

const baseConfig = {
    synchronize: envConfig.nodeEnv === 'development' && !isVercel,
    logging: process.env.DB_LOGGING === 'true' ? true : (['error'] as ('error')[]),
    entities: [__dirname + '/../entities/*.entity.{ts,js}'],
    migrations: [],
    subscribers: [],
};

const dataSourceOptions: DataSourceOptions =
    envConfig.db.type === 'mysql'
        ? {
              type: 'mysql',
              ...(envConfig.db.url
                  ? { url: envConfig.db.url }
                  : {
                        host: envConfig.db.host,
                        port: envConfig.db.port,
                        username: envConfig.db.username,
                        password: envConfig.db.password,
                        database: envConfig.db.name,
                    }),
              charset: 'utf8mb4',
              ssl: envConfig.db.ssl ? { rejectUnauthorized: false } : undefined,
              extra: {
                  connectionLimit: isVercel ? 5 : 15,
              },
              ...baseConfig,
          }
        : {
              type: 'postgres',
              ...(envConfig.db.url
                  ? { url: envConfig.db.url }
                  : {
                        host: envConfig.db.host,
                        port: envConfig.db.port,
                        username: envConfig.db.username,
                        password: envConfig.db.password,
                        database: envConfig.db.name,
                    }),
              ssl: envConfig.db.ssl ? { rejectUnauthorized: false } : false,
              extra: {
                  max: isVercel ? 5 : 15,
                  min: isVercel ? 0 : 2,
                  idleTimeoutMillis: 30000,
                  connectionTimeoutMillis: 10000,
              },
              ...baseConfig,
          };

export const AppDataSource = new DataSource(dataSourceOptions);
