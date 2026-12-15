const Redis = require("ioredis");
const logger = require("./logger");

const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});
redis.on("error", (e) => logger.error("Redis: " + e.message));

const cached = async (key, ttl, fn) => {
  try {
    const hit = await redis.get(key);
    if (hit) {
      logger.info("cache HIT " + key);
      return JSON.parse(hit);
    }
  } catch {}
  logger.info("cache MISS " + key);
  const data = await fn();
  redis.set(key, JSON.stringify(data), "EX", ttl).catch(() => {});
  return data;
};

const bust = (...keys) => redis.del(...keys).catch(() => {});
module.exports = { cached, bust };
