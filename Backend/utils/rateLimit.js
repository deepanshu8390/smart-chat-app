// Tiny in-memory limiter for failed attempts (wrong password, wrong admin key).
// After `max` failures within `windowMs`, the key is locked until the window passes.
export function failureLimiter({ max, windowMs }) {
  const hits = new Map(); // key -> { count, resetAt }

  const get = (key) => {
    const entry = hits.get(key);
    if (entry && entry.resetAt <= Date.now()) {
      hits.delete(key);
      return null;
    }
    return entry;
  };

  return {
    // Seconds left on the lock, or 0 if allowed
    lockedFor(key) {
      const entry = get(key);
      return entry && entry.count >= max ? Math.ceil((entry.resetAt - Date.now()) / 1000) : 0;
    },
    fail(key) {
      const entry = get(key) || { count: 0, resetAt: Date.now() + windowMs };
      entry.count += 1;
      hits.set(key, entry);
    },
    reset(key) {
      hits.delete(key);
    },
  };
}
