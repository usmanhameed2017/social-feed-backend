// Cookie label names type
type CookieLabelNames = {
    accessToken: string;
    refreshToken: string;
    adminAccessToken: string;
    adminRefreshToken: string;
};

type CookieName = keyof CookieLabelNames;

// Rate limit request interface
interface ExpressRateLimitRequest {
    rateLimit: {
        resetTime: Date;
    }
}

// Redis configuration type
type RedisConfigOptions = {
    host: string;
    port: number;
    username: string;
    password: string;
};

// Media file type
type MediaFile = {
    url: string;
    publicId: string;
};

export type { CookieName, CookieLabelNames, ExpressRateLimitRequest, RedisConfigOptions, MediaFile };