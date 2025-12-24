/**
 * Rate limiting middleware
 */

const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit');

// Rate limiter for tool endpoints (very lenient for outbound calls)
// Note: Outbound calls from Retell.ai happen one by one, so we don't need strict limits
const toolLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 1000, // Allow 1000 requests per minute (very high - outbound calls are slow)
  message: {
    error: 'Too many requests',
    message: 'Too many requests from this IP/API key, please try again later.'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  // Use API key as key generator if available, otherwise use IP (with IPv6 support)
  keyGenerator: (req) => {
    const apiKey = req.headers['x-api-key'] || req.query.api_key;
    if (apiKey) {
      return apiKey;
    }
    // Use ipKeyGenerator helper for proper IPv6 support
    return ipKeyGenerator(req);
  },
  // Skip rate limiting if API key matches (Retell.ai calls)
  skip: (req) => {
    const apiKey = req.headers['x-api-key'] || req.query.api_key;
    // If request has the correct API key, skip rate limiting (it's from Retell.ai)
    if (apiKey === process.env.RETELL_API_KEY) {
      return true;
    }
    return false;
  }
});

// Rate limiter for webhook endpoint (more lenient)
const webhookLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // Limit to 60 webhook events per minute
  message: {
    error: 'Too many requests',
    message: 'Too many webhook requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiter for health check (very lenient)
const healthLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // Allow 100 health checks per minute
  message: {
    error: 'Too many requests',
    message: 'Too many health check requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  toolLimiter,
  webhookLimiter,
  healthLimiter
};

