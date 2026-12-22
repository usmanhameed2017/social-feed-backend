import Redis from "ioredis";
import type { RedisConfigOptions } from "../types/common.types";

// Redis configuration options
const redisConfigOptions: RedisConfigOptions = {
    host: String(process.env.REDIS_HOST), 
    port: Number(process.env.REDIS_PORT),
    username: String(process.env.REDIS_USERNAME),
    password: String(process.env.REDIS_PASSWORD)
};

// Redis instance
const redis: Redis<"legacy"> = new Redis(redisConfigOptions);

// Error
redis.on("error", (error) => console.error('Failed to connect with Redis', error.message));

// Connect
redis.on("connect", () => console.log('Connected to Redis'));

export { redisConfigOptions, redis };