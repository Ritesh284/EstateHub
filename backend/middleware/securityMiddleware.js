// Lightweight zero-dependency security headers & sliding-window rate limiter

const securityHeaders = (_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  next();
};

const createRateLimiter = ({ windowMs, max, message }) => {
  const buckets = new Map();

  // Periodically clear expired entries to avoid unbounded memory growth
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entries] of buckets.entries()) {
      const fresh = entries.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, fresh);
      }
    }
  }, Math.max(60000, windowMs));
  if (cleanup.unref) cleanup.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const history = (buckets.get(ip) || []).filter((ts) => now - ts < windowMs);

    if (history.length >= max) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      return res.status(429).json({
        success: false,
        message: message || 'Too many requests. Please try again later.',
      });
    }

    history.push(now);
    buckets.set(ip, history);
    next();
  };
};

module.exports = { securityHeaders, createRateLimiter };
