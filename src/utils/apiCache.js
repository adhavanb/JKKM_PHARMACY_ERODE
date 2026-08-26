/**
 * apiCache.js
 *
 * Stale-While-Revalidate (SWR) + localStorage + in-memory cache for API responses.
 * Ensures 0ms instant render of dynamic database content without visual lag or skeleton flash,
 * while automatically revalidating data in the background.
 */

const MEMORY_CACHE = new Map(); // { key: { data, expiresAt } }
const DEFAULT_TTL_MS = 15 * 60 * 1000; // 15 minutes fresh TTL
const STALE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours stale-while-revalidate

/**
 * Retrieve cached data for a given URL key.
 * Returns valid data if available in memory, localStorage, or sessionStorage.
 */
export function getCache(key, allowStale = true) {
  const now = Date.now();

  // 1. Check in-memory cache first (fastest - 0ms)
  if (MEMORY_CACHE.has(key)) {
    const entry = MEMORY_CACHE.get(key);
    if (entry && entry.data && entry.data.status === 'success') {
      if (now < entry.expiresAt || (allowStale && now < entry.staleUntil)) {
        return entry.data;
      }
    }
    MEMORY_CACHE.delete(key);
  }

  // 2. Check localStorage (persists across page reloads & visits)
  try {
    const raw = localStorage.getItem(`apicache:${key}`);
    if (raw) {
      const entry = JSON.parse(raw);
      if (entry && entry.data && entry.data.status === 'success') {
        if (now < entry.expiresAt || (allowStale && now < entry.staleUntil)) {
          MEMORY_CACHE.set(key, entry);
          return entry.data;
        }
      }
      localStorage.removeItem(`apicache:${key}`);
    }
  } catch (_) {
    // localStorage may be disabled
  }

  // 3. Check sessionStorage fallback
  try {
    const raw = sessionStorage.getItem(`apicache:${key}`);
    if (raw) {
      const entry = JSON.parse(raw);
      if (entry && entry.data && entry.data.status === 'success') {
        if (now < entry.expiresAt || (allowStale && now < entry.staleUntil)) {
          MEMORY_CACHE.set(key, entry);
          return entry.data;
        }
      }
      sessionStorage.removeItem(`apicache:${key}`);
    }
  } catch (_) {}

  return null;
}

/**
 * Store data in cache under the given key.
 * @param {string} key    - URL or identifier
 * @param {*}      data   - Response data to cache
 * @param {number} ttlMs  - Fresh TTL in milliseconds (default: 15 min)
 */
export function setCache(key, data, ttlMs = DEFAULT_TTL_MS) {
  // Only cache valid success responses
  if (!data || data.status !== 'success') {
    return;
  }

  const now = Date.now();
  const entry = {
    data,
    expiresAt: now + ttlMs,
    staleUntil: now + STALE_TTL_MS
  };

  // Store in memory
  MEMORY_CACHE.set(key, entry);

  // Persist to localStorage
  try {
    localStorage.setItem(`apicache:${key}`, JSON.stringify(entry));
  } catch (_) {}

  // Also persist to sessionStorage
  try {
    sessionStorage.setItem(`apicache:${key}`, JSON.stringify(entry));
  } catch (_) {}
}

/**
 * Fetch helper with instant cached return + background revalidation.
 */
export async function fetchWithCache(url, options = {}) {
  const cached = getCache(url, true);
  
  // Background network request to revalidate and update cache
  const networkPromise = fetch(url, options)
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(json => {
      if (json && json.status === 'success') {
        setCache(url, json);
      }
      return json;
    });

  // If cache is already present, return it immediately
  if (cached !== null) {
    // Non-blocking background fetch
    networkPromise.catch(() => {});
    return cached;
  }

  // Otherwise wait for network
  return networkPromise;
}

/**
 * Invalidate a specific cache key.
 */
export function clearCache(key) {
  MEMORY_CACHE.delete(key);
  try { localStorage.removeItem(`apicache:${key}`); } catch (_) {}
  try { sessionStorage.removeItem(`apicache:${key}`); } catch (_) {}
}

/**
 * Clear all cached entries.
 */
export function clearAllCache() {
  MEMORY_CACHE.clear();
  try {
    const localKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('apicache:')) localKeys.push(k);
    }
    localKeys.forEach(k => localStorage.removeItem(k));
  } catch (_) {}

  try {
    const sessionKeys = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith('apicache:')) sessionKeys.push(k);
    }
    sessionKeys.forEach(k => sessionStorage.removeItem(k));
  } catch (_) {}
}
