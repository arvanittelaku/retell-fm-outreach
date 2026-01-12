require("dotenv").config();
const express = require("express");
const toolsRouter = require("./routes/tools");

// Validate required environment variables
const requiredEnvVars = ['GHL_API_KEY', 'GHL_LOCATION_ID', 'GHL_CALENDAR_ID'];
const missing = requiredEnvVars.filter(v => !process.env[v]);
if (missing.length > 0) {
  console.error('❌ ERROR: Missing required environment variables:');
  missing.forEach(v => console.error(`   - ${v}`));
  console.error('\nPlease set these in your .env file before starting the server.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
// Capture raw body for webhook signature verification
app.use(express.json({ verify: (req, res, buf) => { 
  req.rawBody = buf; 
} }));

// CORS - Allow requests from Retell.ai and localhost (for testing)
const allowedOrigins = [
  'https://api.retell.ai',
  'https://retell.ai',
  'http://localhost:3000',
  'http://localhost:3001',
  // Add your production domain here if needed
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : [])
];

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (origin && allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  } else if (!origin) {
    // In production, reject requests without origin for security
    // In development, allow for testing (Postman, curl, etc.)
    if (isProduction) {
      // Only allow requests without origin for health check
      if (req.path === '/health') {
        res.header("Access-Control-Allow-Origin", "*");
      } else {
        // Reject other requests without origin in production
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Origin header required in production'
        });
      }
    } else {
      // Development: allow requests without origin
      res.header("Access-Control-Allow-Origin", "*");
    }
  } else {
    // Origin provided but not in allowed list
    if (isProduction) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Origin not allowed'
      });
    }
    // Development: allow but log warning
    console.warn(`⚠️  Request from unallowed origin: ${origin}`);
    res.header("Access-Control-Allow-Origin", "*");
  }
  
  res.header("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, X-API-Key, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// Security middleware
const { verifyApiKey, verifyWebhookSignature } = require('./middleware/auth');

// Rate limiting middleware
const { toolLimiter, webhookLimiter, healthLimiter } = require('./middleware/rateLimit');

// Request ID middleware (for log correlation)
const requestIdMiddleware = require('./middleware/requestId');

// Apply request ID to all requests
app.use(requestIdMiddleware);

// Routes
// Tool endpoints require API key authentication and rate limiting
app.use("/api/tools", toolLimiter, verifyApiKey, toolsRouter);

// Enhanced health check endpoint
app.get("/health", healthLimiter, async (req, res) => {
  try {
    const health = {
      status: "ok",
      message: "Server is running",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: require('./package.json').version || '1.0.0'
    };
    
    // Check GHL connection (non-blocking)
    try {
      const GHLClient = require('./ghl/client');
      const client = new GHLClient(
        process.env.GHL_API_KEY,
        process.env.GHL_LOCATION_ID
      );
      
      // Quick test - try to get contacts (lightweight check)
      const testResult = await Promise.race([
        client.makeRequest('GET', `/contacts/?locationId=${process.env.GHL_LOCATION_ID}&limit=1`),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 3000))
      ]);
      
      health.ghl = {
        connected: true,
        status: "ok"
      };
    } catch (ghlError) {
      health.ghl = {
        connected: false,
        status: "error",
        message: ghlError.message
      };
    }
    
    // Check environment variables
    health.config = {
      ghl_api_key: !!process.env.GHL_API_KEY,
      ghl_location_id: !!process.env.GHL_LOCATION_ID,
      ghl_calendar_id: !!process.env.GHL_CALENDAR_ID,
      retell_api_key: !!process.env.RETELL_API_KEY,
      webhook_secret: !!process.env.RETELL_WEBHOOK_SECRET
    };
    
    const isHealthy = health.ghl.connected && 
                      health.config.ghl_api_key && 
                      health.config.ghl_location_id && 
                      health.config.ghl_calendar_id;
    
    res.status(isHealthy ? 200 : 503).json(health);
  } catch (error) {
    res.status(503).json({
      status: "error",
      message: "Health check failed",
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Webhook endpoint for Retell.ai call events
// Note: Signature verification is enabled - requires RETELL_WEBHOOK_SECRET to be set
app.post("/webhook", webhookLimiter, verifyWebhookSignature, async (req, res) => {
  try {
    // COMPREHENSIVE LOGGING - Log EVERYTHING about the webhook request
    console.log(`\n${'='.repeat(80)}`);
    console.log(`[${req.id || 'no-id'}] 🔔 WEBHOOK RECEIVED`);
    console.log(`${'='.repeat(80)}`);
    console.log(`[${req.id || 'no-id'}] 📋 Request Method: ${req.method}`);
    console.log(`[${req.id || 'no-id'}] 📋 Request URL: ${req.url}`);
    console.log(`[${req.id || 'no-id'}] 📋 Request IP: ${req.ip}`);
    console.log(`[${req.id || 'no-id'}] 📋 Request Timestamp: ${new Date().toISOString()}`);
    console.log(`[${req.id || 'no-id'}] 📋 Request Headers (keys only):`, Object.keys(req.headers));
    console.log(`[${req.id || 'no-id'}] 📋 Request Body Type:`, typeof req.body);
    console.log(`[${req.id || 'no-id'}] 📋 Request Body Keys:`, req.body ? Object.keys(req.body) : 'null');
    if (req.body && req.body.call) {
      console.log(`[${req.id || 'no-id'}] 📋 Call Object Keys:`, Object.keys(req.body.call));
      console.log(`[${req.id || 'no-id'}] 📋 Call ID:`, req.body.call.call_id);
      console.log(`[${req.id || 'no-id'}] 📋 Has tool_calls:`, !!req.body.call.tool_calls);
      console.log(`[${req.id || 'no-id'}] 📋 Tool calls count:`, req.body.call.tool_calls?.length || 0);
      if (req.body.call.tool_calls && req.body.call.tool_calls.length > 0) {
        console.log(`[${req.id || 'no-id'}] 📋 First tool call structure:`, JSON.stringify(req.body.call.tool_calls[0], null, 2));
      }
    }
    console.log(`${'='.repeat(80)}\n`);
    
    const { event, call } = req.body;
    
    if (!event) {
      console.error(`[${req.id || 'no-id'}] ❌ ERROR: No event in webhook body`);
      return res.status(400).json({ error: 'Missing event field' });
    }
    
    console.log(`[${req.id || 'no-id'}] ✅ Received Retell webhook event: ${event} for call ${call?.call_id || 'unknown'}`);
    
    // Handle different Retell events
    switch (event) {
      case 'call_started':
        console.log(`[${req.id || 'no-id'}] 📞 Call started:`, {
          call_id: call.call_id,
          from: call.from_number,
          to: call.to_number,
          direction: call.direction
        });
        // You can create/update contact in GHL here if needed
        break;
        
      case 'call_ended':
        console.log(`[${req.id || 'no-id'}] 📞 Call ended:`, {
          call_id: call.call_id,
          duration: call.duration,
          end_reason: call.end_reason,
          transcript_length: call.transcript?.length || 0,
          has_metadata: !!call.metadata,
          metadata_keys: call.metadata ? Object.keys(call.metadata) : [],
          tool_calls_count: call.tool_calls?.length || 0
        });
        // Log full call object for debugging (first 2000 chars)
        console.log(`[${req.id || 'no-id'}] 📋 Full call object (truncated):`, JSON.stringify(call, null, 2).substring(0, 2000));
        console.log(`[${req.id || 'no-id'}] 💾 Starting to save call summary...`);
        // Process call data and update GHL
        await processCallEnd(call);
        console.log(`[${req.id || 'no-id'}] ✅ Call summary processing completed`);
        break;
        
      case 'call_analyzed':
        console.log(`[${req.id || 'no-id'}] 📊 Call analyzed:`, call);
        // Process analyzed call data
        await processCallAnalysis(call);
        break;
        
      default:
        console.log(`[${req.id || 'no-id'}] ⚠️ Unhandled Retell event: ${event}`);
    }
    
    res.status(200).json({ received: true, event, call_id: call?.call_id });
  } catch (error) {
    console.error(`[${req.id || 'no-id'}] ❌ Error processing webhook:`, error);
    console.error(`[${req.id || 'no-id'}] ❌ Error stack:`, error.stack);
    res.status(500).json({ error: 'Webhook processing failed', message: error.message });
  }
});

// Process call end event
async function processCallEnd(call) {
  try {
    const GHLContacts = require('./ghl/contacts');
    const { saveCallSummaryToCSV } = require('./utils/callSummary');
    
    const contacts = new GHLContacts(
      process.env.GHL_API_KEY,
      process.env.GHL_LOCATION_ID
    );
    
    // Extract contact information from call
    // Retell sends contact data in retell_llm_dynamic_variables (from CSV/API), not metadata
    const phoneNumber = call.direction === 'outbound' ? call.to_number : call.from_number;
    
    // Try retell_llm_dynamic_variables first (from CSV/API), then fall back to metadata
    const dynamicVars = call.retell_llm_dynamic_variables || {};
    const metadata = call.metadata || {};
    
    // Build contact name from first_name + last_name, or use contact_name
    const firstName = dynamicVars.first_name || metadata.first_name || '';
    const lastName = dynamicVars.last_name || metadata.last_name || '';
    const contactName = dynamicVars.contact_name || metadata.contact_name || 
                       (firstName && lastName ? `${firstName} ${lastName}` : firstName || lastName || 'Unknown');
    
    // Get email from dynamic variables or metadata
    const contactEmail = dynamicVars.email || dynamicVars.contact_email || 
                        metadata.email || metadata.contact_email || '';
    
    // Get company name
    const companyName = dynamicVars.company_name || metadata.company_name || '';
    
    console.log(`[processCallEnd] Extracted contact info:`, {
      phoneNumber,
      contactName,
      contactEmail,
      companyName,
      has_dynamic_vars: !!call.retell_llm_dynamic_variables,
      has_metadata: !!call.metadata,
      dynamic_vars_keys: call.retell_llm_dynamic_variables ? Object.keys(call.retell_llm_dynamic_variables) : []
    });
    
    // Find or create contact in GHL
    const contact = await contacts.findOrCreateContact(
      phoneNumber,
      contactEmail,
      contactName,
      companyName
    );
    
    // Update call status custom field
    if (process.env.GHL_CALL_STATUS_FIELD_ID && contact.id) {
      let callStatus = 'Call Completed';
      if (call.end_reason === 'user_hangup') {
        callStatus = 'Call Completed - User Hung Up';
      } else if (call.end_reason === 'agent_hangup') {
        callStatus = 'Call Completed - Agent Ended';
      } else if (call.end_reason === 'dial_no_answer') {
        callStatus = 'No Answer';
      }
      
      await contacts.updateContact(contact.id, {
        customFields: [
          {
            id: process.env.GHL_CALL_STATUS_FIELD_ID,
            value: callStatus
          }
        ],
        tags: ['Cold Call', 'Finish Maker', 'Retell.ai Call']
      });
    }
    
    // Save call summary to CSV
    await saveCallSummaryToCSV(call);
    
    console.log('Call data synced to GHL for contact:', contact.id);
  } catch (error) {
    console.error('Error processing call end:', error);
  }
}

// Process call analysis event
async function processCallAnalysis(call) {
  try {
    console.log('Processing call analysis for:', call.call_id);
    
    const GHLContacts = require('./ghl/contacts');
    const contacts = new GHLContacts(
      process.env.GHL_API_KEY,
      process.env.GHL_LOCATION_ID
    );
    
    // Extract contact information
    // Retell sends contact data in retell_llm_dynamic_variables (from CSV/API), not metadata
    const phoneNumber = call.direction === 'outbound' ? call.to_number : call.from_number;
    
    // Try retell_llm_dynamic_variables first (from CSV/API), then fall back to metadata
    const dynamicVars = call.retell_llm_dynamic_variables || {};
    const metadata = call.metadata || {};
    
    // Build contact name from first_name + last_name, or use contact_name
    const firstName = dynamicVars.first_name || metadata.first_name || '';
    const lastName = dynamicVars.last_name || metadata.last_name || '';
    const contactName = dynamicVars.contact_name || metadata.contact_name || 
                       (firstName && lastName ? `${firstName} ${lastName}` : firstName || lastName || 'Unknown');
    
    // Get email from dynamic variables or metadata
    const contactEmail = dynamicVars.email || dynamicVars.contact_email || 
                        metadata.email || metadata.contact_email || '';
    
    // Get company name
    const companyName = dynamicVars.company_name || metadata.company_name || '';
    
    // Find or get the contact
    let contact;
    try {
      contact = await contacts.findOrCreateContact(
        phoneNumber,
        contactEmail,
        contactName,
        companyName
      );
    } catch (error) {
      console.error('Error finding/creating contact for analysis:', error);
      return; // Can't proceed without contact
    }
    
    if (!contact || !contact.id) {
      console.warn('No contact ID available for call analysis');
      return;
    }
    
    // Extract call insights from analysis data
    const analysis = call.analysis || {};
    const transcript = call.transcript || '';
    const summary = analysis.summary || '';
    const sentiment = analysis.sentiment || '';
    const topics = analysis.topics || [];
    const toolCalls = call.tool_calls || [];
    
    // Determine call outcome
    let callOutcome = 'Call Completed';
    let interestLevel = 'Unknown';
    let appointmentBooked = false;
    let objections = [];
    let nextSteps = [];
    
    // Check if appointment was booked (look for tool calls or transcript mentions)
    const appointmentToolCalls = toolCalls.filter(tc => 
      tc.tool_name === 'book-appointment' || 
      tc.function_name === 'book-appointment'
    );
    
    if (appointmentToolCalls.length > 0) {
      appointmentBooked = true;
      callOutcome = 'Appointment Booked';
      interestLevel = 'High';
      
      // Extract appointment details if available
      const appointmentData = appointmentToolCalls[0].result || {};
      if (appointmentData.appointment_id) {
        nextSteps.push(`Appointment ID: ${appointmentData.appointment_id}`);
      }
    }
    
    // Parse transcript for key information
    const transcriptLower = transcript.toLowerCase();
    
    // Check for objections
    const objectionKeywords = ['not interested', 'not ready', 'too expensive', 'busy', 'call back later', 'not now'];
    objectionKeywords.forEach(keyword => {
      if (transcriptLower.includes(keyword)) {
        objections.push(keyword);
      }
    });
    
    // Determine interest level from transcript
    if (transcriptLower.includes('interested') || transcriptLower.includes('yes') || transcriptLower.includes('sounds good')) {
      interestLevel = 'High';
    } else if (transcriptLower.includes('maybe') || transcriptLower.includes('think about it')) {
      interestLevel = 'Medium';
    } else if (transcriptLower.includes('not interested') || transcriptLower.includes('no thanks')) {
      interestLevel = 'Low';
    }
    
    // Extract next steps from transcript
    if (transcriptLower.includes('call back') || transcriptLower.includes('follow up')) {
      nextSteps.push('Follow-up call needed');
    }
    if (transcriptLower.includes('send information') || transcriptLower.includes('email')) {
      nextSteps.push('Send information via email');
    }
    
    // Update call outcome based on analysis
    if (sentiment) {
      if (sentiment === 'positive' && !appointmentBooked) {
        callOutcome = 'Positive - No Appointment';
      } else if (sentiment === 'negative') {
        callOutcome = 'Negative Response';
        interestLevel = 'Low';
      }
    }
    
    // Prepare update data for GHL
    const updateData = {
      tags: ['Cold Call', 'Finish Maker', 'Retell.ai Call', 'Call Analyzed']
    };
    
    // Add custom fields if configured
    if (process.env.GHL_CALL_STATUS_FIELD_ID) {
      updateData.customFields = [
        {
          id: process.env.GHL_CALL_STATUS_FIELD_ID,
          value: callOutcome
        }
      ];
      
      // Add additional custom fields if available
      // You can add more custom field IDs in .env for:
      // - Interest Level
      // - Appointment Status
      // - Objections
      // - Next Steps
    }
    
    // Add tags based on outcome
    if (appointmentBooked) {
      updateData.tags.push('Appointment Booked', 'High Interest');
    } else if (interestLevel === 'High') {
      updateData.tags.push('High Interest', 'Follow-up Needed');
    } else if (interestLevel === 'Low') {
      updateData.tags.push('Low Interest');
    }
    
    if (objections.length > 0) {
      updateData.tags.push('Has Objections');
    }
    
    // Update contact in GHL
    try {
      await contacts.updateContact(contact.id, updateData);
      console.log('Call analysis synced to GHL for contact:', contact.id);
      console.log('Call outcome:', callOutcome);
      console.log('Interest level:', interestLevel);
      console.log('Appointment booked:', appointmentBooked);
      if (objections.length > 0) {
        console.log('Objections:', objections.join(', '));
      }
      if (nextSteps.length > 0) {
        console.log('Next steps:', nextSteps.join(', '));
      }
    } catch (error) {
      console.error('Error updating contact with call analysis:', error);
    }
    
    // Log summary for debugging
    console.log('Call Analysis Summary:', {
      call_id: call.call_id,
      contact_id: contact.id,
      outcome: callOutcome,
      interest_level: interestLevel,
      appointment_booked: appointmentBooked,
      objections_count: objections.length,
      next_steps_count: nextSteps.length,
      transcript_length: transcript.length,
      has_summary: !!summary,
      has_sentiment: !!sentiment
    });
    
  } catch (error) {
    console.error('Error processing call analysis:', error);
    console.error('Error stack:', error.stack);
  }
}

// Start server
const server = app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
