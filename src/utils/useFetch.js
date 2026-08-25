/**
 * useFetch.js
 *
 * Reusable hook for fetching API data with:
 * - AbortController cleanup on unmount / dependency change
 * - Race condition prevention (ignores stale responses)
 * - Optional integration with apiCache
 *
 * Usage:
 *   const { data, loading, error } = useFetch('/api/hero_slides.php');
 *
 *   // With cache TTL override (0 = no cache):
 *   const { data, loading } = useFetch('/api/gallery.php', { ttlMs: 60_000 });
 *
 *   // With a transform function:
 *   const { data: slides } = useFetch('/api/hero_slides.php', {
 *     transform: d => d.data.filter(s => s.is_active == 1)
 *   });
 */

import { useState, useEffect, useRef } from 'react';
import { getCache, setCache } from './apiCache';

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * @param {string|null} url       - API URL to fetch. Pass null to skip fetching.
 * @param {object}      options
 * @param {number}      options.ttlMs     - Cache TTL in ms. 0 disables caching.
 * @param {function}    options.transform - Transform fn applied to raw JSON response.
 * @param {object}      options.fetchOptions - Passed directly to fetch().
 */
export function useFetch(url, options = {}) {
  const { ttlMs = DEFAULT_TTL_MS, transform, fetchOptions } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState(null);

  // Track whether the component is still mounted
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!url) {
      setLoading(false);
      return;
    }

    // Check cache first
    if (ttlMs > 0) {
      const cached = getCache(url);
      if (cached !== null) {
        const transformed = transform ? transform(cached) : cached;
        setData(transformed);
        setLoading(false);
        return;
      }
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal, ...fetchOptions })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(json => {
        if (!isMountedRef.current) return; // Component unmounted — drop response

        // Cache raw JSON
        if (ttlMs > 0) setCache(url, json, ttlMs);

        const transformed = transform ? transform(json) : json;
        setData(transformed);
        setLoading(false);
      })
      .catch(err => {
        if (err.name === 'AbortError') return; // Expected — request was cancelled
        if (!isMountedRef.current) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [url]); // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error };
}

/**
 * Fetch multiple URLs in parallel using Promise.allSettled.
 * Returns { results: [...], loading, anyError }
 *
 * Usage:
 *   const { results, loading } = useParallelFetch([url1, url2, url3]);
 *   const [data1, data2, data3] = results;
 */
export function useParallelFetch(urls = [], options = {}) {
  const { ttlMs = DEFAULT_TTL_MS } = options;
  const [results, setResults] = useState(urls.map(() => null));
  const [loading, setLoading] = useState(urls.length > 0);
  const [anyError, setAnyError] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!urls || urls.length === 0) {
      setLoading(false);
      return;
    }

    const controllers = urls.map(() => new AbortController());
    setLoading(true);
    setAnyError(false);

    // Check cache for each URL, only fetch uncached ones
    const promises = urls.map((url, i) => {
      if (!url) return Promise.resolve(null);
      if (ttlMs > 0) {
        const cached = getCache(url);
        if (cached !== null) return Promise.resolve(cached);
      }
      return fetch(url, { signal: controllers[i].signal })
        .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
        .then(json => { if (ttlMs > 0) setCache(url, json, ttlMs); return json; });
    });

    Promise.allSettled(promises).then(settled => {
      if (!isMountedRef.current) return;
      let hasError = false;
      const data = settled.map(r => {
        if (r.status === 'rejected') { hasError = true; return null; }
        return r.value;
      });
      setResults(data);
      setAnyError(hasError);
      setLoading(false);
    });

    return () => controllers.forEach(c => c.abort());
  }, [urls.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  return { results, loading, anyError };
}
