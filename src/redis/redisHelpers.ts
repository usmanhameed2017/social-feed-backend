import { redis } from "./connection";

// Set Cache
const setCache = async <T>(key: string, value: T, minutes = 5) => {
    try
    {
        await redis.set(key, JSON.stringify(value), "EX", minutes * 60);
        return true;
    } 
    catch (error)
    {
        console.log("Failed to set cache", error instanceof Error ? error.message : error);
        return false;
    }
};

// Get Cache
const getCache = async <T>(key: string): Promise<T | null> => {
    try 
    {
        const data = await redis.get(key);
        return data ? JSON.parse(data) : null;
    }
    catch(error)
    {
        console.log("Failed to get cache", error instanceof Error ? error.message : error);
        return null;
    }
};

// Delete Cache
const deleteCache = async (key: string) => {
    try 
    {
        await redis.del(key);
        return true;
    } 
    catch(error) 
    {
        console.log("Failed to delete cache", error instanceof Error ? error.message : error);
        return false;
    }
};

// Delete cache by pattern
const deleteCacheByPattern = async (pattern: string) => {
    try 
    {
        const keys = await redis.keys(pattern);
        if(keys.length === 0) return false;

        await redis.del(...keys);
        return true;
    }
    catch(error)
    {
        console.log("Failed to delete cache by pattern", error instanceof Error ? error.message : error);
        return false;
    }
};

// Get and delete cache
const getAndDeleteCache = async <T>(key: string): Promise<T | null> => {
    try 
    {
        const data = await redis.getdel(key);
        return data ? JSON.parse(data) : null;
    } 
    catch(error) 
    {
        console.log("Failed to get and delete cache", error instanceof Error ? error.message : error);
        return null;
    }
};

// Delete multi caches
const deleteMultiCaches = async (...keys: string[]) => {
    try 
    {
        await Promise.all(keys.map(key => deleteCacheByPattern(key)));
        return true;
    } 
    catch(error) 
    {
        console.log("Failed to delete multi caches", error instanceof Error ? error.message : error);
        return false;
    }
};

export { setCache, getCache, deleteCache, deleteCacheByPattern, getAndDeleteCache, deleteMultiCaches };