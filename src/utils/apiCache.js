/**
 * apiCache.js
 *
 * Simple in-memory + sessionStorage cache for API responses.
 * Prevents duplicate fetches on route transitions and back-navigation.
 *
 * Usage:
 *   import { getCache, setCache, clearCache } from './apiCache';
 *   const cached = getCache('/api/hero_slides.php');
 *   if (cached) { ... } else { fetch(url).then(d => setCache(url, d)); }
 */

const MEMORY_CACHE = new Map(); // { key: { data, expiresAt } }

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Retrieve cached data for a given URL key.
 * Returns null if not cached or expired.
 */
export function getCache(key) {
  // 1. Check in-memory cache first (fastest)
  if (MEMORY_CACHE.has(key)) {
    const entry = MEMORY_CACHE.get(key);
    if (Date.now() < entry.expiresAt) {
      return entry.data;
    }
    MEMORY_CACHE.delete(key);
  }

  // 2. Fall back to sessionStorage (survives component remounts)
  try {
    const raw = sessionStorage.getItem(`apicache:${key}`);
    if (raw) {
      const entry = JSON.parse(raw);
      if (Date.now() < entry.expiresAt) {
        // Re-warm memory cache
        MEMORY_CACHE.set(key, entry);
        return entry.data;
      }
      sessionStorage.removeItem(`apicache:${key}`);
    }
  } catch (_) {
    // sessionStorage may be unavailable (private mode, quota)
  }

  return null;
}

/**
 * Store data in cache under the given key.
 * @param {string} key    - URL or identifier
 * @param {*}      data   - Response data to cache
 * @param {number} ttlMs  - TTL in milliseconds (default: 5 min)
 */
export function setCache(key, data, ttlMs = DEFAULT_TTL_MS) {
  const entry = { data, expiresAt: Date.now() + ttlMs };

  // Store in memory
  MEMORY_CACHE.set(key, entry);

  // Persist to sessionStorage
  try {
    sessionStorage.setItem(`apicache:${key}`, JSON.stringify(entry));
  } catch (_) {
    // Silently ignore quota errors
  }
}

/**
 * Invalidate a specific cache key (e.g., after admin saves).
 */
export function clearCache(key) {
  MEMORY_CACHE.delete(key);
  try {
    sessionStorage.removeItem(`apicache:${key}`);
  } catch (_) {}
}

/**
 * Clear all cached entries.
 */
export function clearAllCache() {
  MEMORY_CACHE.clear();
  try {
    const keysToRemove = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith('apicache:')) keysToRemove.push(k);
    }
    keysToRemove.forEach(k => sessionStorage.removeItem(k));
  } catch (_) {}
}
