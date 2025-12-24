/**
 * Request ID middleware for log correlation
 */

const { randomUUID } = require('crypto');

/**
 * Generate and attach request ID to requests
 * Helps correlate logs across the system
 * 
 * Usage in code: console.log(`[${req.id}]`, 'Your message');
 */
function requestIdMiddleware(req, res, next) {
  // Generate unique request ID
  const requestId = randomUUID();
  
  // Attach to request object
  req.id = requestId;
  req.requestId = requestId; // Alias for convenience
  
  // Add to response header (useful for debugging)
  res.setHeader('X-Request-ID', requestId);
  
  // Log request with ID
  console.log(`[${requestId}] ${req.method} ${req.path} from ${req.ip}`);
  
  next();
}

module.exports = requestIdMiddleware;

