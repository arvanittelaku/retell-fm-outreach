/**
 * Authentication middleware for securing endpoints
 */

// Middleware to verify API key for tool endpoints
function verifyApiKey(req, res, next) {
  // Get API key from header or query parameter
  const apiKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '') || req.query.api_key;
  
  // Get expected API key from environment
  const expectedApiKey = process.env.RETELL_API_KEY || process.env.API_KEY;
  
  // If no API key is configured, allow access (for development)
  // In production, you MUST set RETELL_API_KEY
  if (!expectedApiKey) {
    console.warn('⚠️  WARNING: No API key configured. Endpoints are open. Set RETELL_API_KEY in production!');
    return next();
  }
  
  // If API key is provided, verify it
  if (!apiKey) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'API key required. Provide X-API-Key header or api_key query parameter.'
    });
  }
  
  if (apiKey !== expectedApiKey) {
    console.warn(`⚠️  Invalid API key attempt from ${req.ip}`);
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Invalid API key.'
    });
  }
  
  // API key is valid
  next();
}

// Middleware to verify Retell.ai webhook signature
// Note: This requires raw body, so it should be used before express.json() middleware
// For now, we'll verify after parsing (less secure but works with current setup)
function verifyWebhookSignature(req, res, next) {
  // TEMPORARILY DISABLED FOR TESTING - RE-ENABLE FOR PRODUCTION
  // This allows webhooks to pass through without signature verification
  // TODO: Re-enable signature verification once we confirm webhooks are working
  console.log('⚠️  Webhook signature verification DISABLED for testing');
  console.log(`   Request from: ${req.ip}`);
  console.log(`   Has signature header: ${!!req.headers['x-retell-signature']}`);
  console.log(`   Signature value: ${req.headers['x-retell-signature'] || 'none'}`);
  return next();
  
  /* ORIGINAL CODE (commented out - re-enable after testing):
  // Get signature from header
  const signature = req.headers['x-retell-signature'] || req.headers['x-signature'];
  
  // Retell.ai uses the API key for webhook signature verification
  // Get API key from environment (same one used for tool endpoints)
  const apiKey = process.env.RETELL_API_KEY;
  
  // If no API key is configured, allow access (for development)
  // In production, you MUST set RETELL_API_KEY
  if (!apiKey) {
    console.warn('⚠️  WARNING: No RETELL_API_KEY configured. Webhooks are open. Set RETELL_API_KEY in production!');
    return next();
  }
  
  // If signature is provided, verify it
  if (!signature) {
    console.warn(`⚠️  Webhook request without signature from ${req.ip}`);
    // In development, allow without signature (for testing)
    // In production, you should require signature
    if (process.env.NODE_ENV === 'production') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Webhook signature required.'
      });
    }
    console.warn('⚠️  Allowing webhook without signature (development mode)');
    return next();
  }
  
  // Verify signature using Retell.ai's method
  // Retell.ai uses HMAC-SHA256 with the API key
  const crypto = require('crypto');
  
  // Get raw body - MUST use raw body buffer, not stringified JSON
  // This is critical: parsing and re-stringifying can alter the content
  const rawBody = req.rawBody;
  
  if (!rawBody) {
    console.warn('⚠️  No raw body available for signature verification');
    // In development, allow without raw body
    if (process.env.NODE_ENV === 'production') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Raw body required for signature verification.'
      });
    }
    return next();
  }
  
  // Compute expected signature using API key
  const expectedSignature = crypto
    .createHmac('sha256', apiKey)
    .update(rawBody)
    .digest('hex');
  
  // Compare signatures (use constant-time comparison to prevent timing attacks)
  let isValid = false;
  try {
    // Try hex comparison first
    isValid = crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  } catch (e) {
    // If signature format doesn't match, try string comparison as fallback
    isValid = signature === expectedSignature;
  }
  
  if (!isValid) {
    console.warn(`⚠️  Invalid webhook signature from ${req.ip}`);
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Invalid webhook signature.'
    });
  }
  
  // Signature is valid
  next();
  */
}

module.exports = {
  verifyApiKey,
  verifyWebhookSignature
};

