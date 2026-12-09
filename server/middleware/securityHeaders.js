/**
 * Minimal security headers (no new dependencies).
 * The frontend and API are same-origin in production; these headers
 * harden the served pages against MIME sniffing and clickjacking.
 */
export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  // Keep the API JSON-only; never let browsers execute it as a page
  if (req.path.startsWith('/api')) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }
  next();
}
