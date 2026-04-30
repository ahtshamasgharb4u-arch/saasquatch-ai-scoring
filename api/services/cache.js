/**
 * Redis cache wrapper using Upstash.
 * Falls back to an in-memory Map if Upstash env vars are not set.
 */

const TTL_SECONDS = 72 * 60 * 60; // 72 hours

let redis = null;
const memoryCache = new Map();

function getRedis() {
  if (redis) return redis;
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const { Redis } = require("@upstash/redis");
      redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN
      });
      console.log("✅  Upstash Redis connected");
    } catch (e) {
      console.warn("⚠️  Upstash Redis failed, using in-memory cache:", e.message);
    }
  } else {
    console.log("ℹ️  No Upstash credentials — using in-memory cache");
  }
  return redis;
}

async function get(key) {
  const r = getRedis();
  if (r) {
    try {
      const val = await r.get(key);
      return val ? (typeof val === "string" ? JSON.parse(val) : val) : null;
    } catch { return null; }
  }
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expires) { memoryCache.delete(key); return null; }
  return entry.value;
}

async function set(key, value) {
  const r = getRedis();
  if (r) {
    try { await r.set(key, JSON.stringify(value), { ex: TTL_SECONDS }); } catch {}
    return;
  }
  memoryCache.set(key, { value, expires: Date.now() + TTL_SECONDS * 1000 });
}

module.exports = { get, set };
