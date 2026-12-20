import { createHash } from "node:crypto";
import redisClient from "../config/redis.js";

const CACHE_TTL = 60 * 60;

const generateCacheKey = (task, prompt) => {
  const hash = createHash("sha256").update(`${task}:${prompt}`).digest("hex");

  return `solvestack:ai:v1:${task}:${hash}`;
};

export const getCachedAIResponse = async (task, prompt) => {
  try {
    if (!redisClient.isReady) {
      return null;
    }

    const cacheKey = generateCacheKey(task, prompt);

    return await redisClient.get(cacheKey);
  } catch (error) {
    console.error("AI cache read failed:", error.message);
    return null;
  }
};

export const cacheAIResponse = async (task, prompt, response) => {
  try {
    if (!redisClient.isReady || !response) {
      return false;
    }

    const cacheKey = generateCacheKey(task, prompt);

    await redisClient.set(cacheKey, response, {
      EX: CACHE_TTL,
    });

    return true;
  } catch (error) {
    console.error("AI cache write failed:", error.message);
    return false;
  }
};
