import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL,

  disableOfflineQueue: true,

  socket: {
    reconnectStrategy: (retries) => {
      const delay = Math.min(retries * 500, 5000);

      console.log(`Redis reconnect attempt ${retries}. Retrying in ${delay}ms`);

      return delay;
    },
  },
});

redisClient.on("error", (error) => {
  console.error("Redis client error:", error.message);
});

redisClient.on("connect", () => {
  console.log("Connecting to Redis...");
});

redisClient.on("ready", () => {
  console.log("Redis connection is ready.");
});

redisClient.on("reconnecting", () => {
  console.log("Reconnecting to Redis...");
});

export const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    console.warn("REDIS_URL is missing. Redis is disabled.");
    return false;
  }

  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }

    const response = await redisClient.ping();

    console.log(`Redis connected successfully: ${response}`);
    return true;
  } catch (error) {
    console.error("Redis connection failed:", error.message);
    return false;
  }
};

export default redisClient;
