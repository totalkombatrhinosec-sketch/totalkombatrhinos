
// import Redis from 'ioredis'; // To be installed when ready
// import { envConfig } from '../../config/env.config';

export class CacheService {
    // private redis: Redis;

    constructor() {
        // if (envConfig.redisUrl) {
        //     this.redis = new Redis(envConfig.redisUrl);
        // }
    }

    async get<T>(key: string): Promise<T | null> {
        // if (!this.redis) return null;
        // const data = await this.redis.get(key);
        // return data ? JSON.parse(data) : null;
        return null;
    }

    async set(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
        // if (!this.redis) return;
        // await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
        console.log(`[CacheService] Mock set: ${key}`);
    }

    async del(key: string): Promise<void> {
        // if (!this.redis) return;
        // await this.redis.del(key);
    }

    async flushAll(): Promise<void> {
        // if (!this.redis) return;
        // await this.redis.flushall();
    }
}
