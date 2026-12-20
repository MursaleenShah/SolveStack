import "dotenv/config";
import redisClient from "../config/redis.js";

const testRedis = async () => {
  try {
    await redisClient.connect();

    await redisClient.set("solvestack:test", "Redis is working!");

    const result = await redisClient.get("solvestack:test");
    console.log("GET result:", result);

    const deleted = await redisClient.del("solvestack:test");
    console.log("DEL result:", deleted);
  } catch (error) {
    console.error("Redis test failed:", error.message);
  } finally {
    if (redisClient.isOpen) {
      await redisClient.quit();
    }
  }
};

testRedis();
