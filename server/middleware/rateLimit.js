/**
 * Tiny in-memory rate limiter (no new dependencies).
 * Tracks request counts per IP in a sliding window and answers 429
 * when the budget is exceeded. Resets automatically as windows expire.
 */
export function rateLimit({ windowMs = 60_000, max = 60 } = {}) {
  const hits = new Map(); // ip -> { count, resetAt }

  // Periodic cleanup so the map cannot grow forever
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(ip);
    }
  }, windowMs);
  timer.unref?.();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(ip, entry);
    }

    entry.count += 1;

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'Too many requests. Please slow down and try again shortly.',
      });
    }
    next();
  };
}
