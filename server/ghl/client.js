class GHLClient {
  constructor(apiKey, locationId) {
    this.apiKey = apiKey;
    this.locationId = locationId;
    this.baseURL = 'https://services.leadconnectorhq.com';
  }

  async makeRequest(method, endpoint, data = null, retryCount = 0) {
    const MAX_RETRIES = 3;
    const RETRY_DELAYS = [1000, 2000, 4000]; // Exponential backoff: 1s, 2s, 4s
    
    const url = `${this.baseURL}${endpoint}`;
    
    const options = {
      method,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'Version': '2021-07-28'
      }
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    try {
      if (retryCount > 0) {
        console.log(`Making GHL API request (attempt ${retryCount + 1}/${MAX_RETRIES + 1}): ${method} ${url}`);
      } else {
        console.log(`Making GHL API request: ${method} ${url}`);
      }
      
      // Add timeout (30 seconds)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      console.log(`GHL API Response Status: ${response.status} ${response.statusText}`);
      console.log(`GHL API Response Headers:`, Object.fromEntries(response.headers.entries()));
      
      // Get response text first to handle empty or non-JSON responses
      const responseText = await response.text();
      console.log(`GHL API Response Body Length: ${responseText.length} characters`);
      
      // Parse JSON only if there's content and it looks like JSON
      let result = {};
      if (responseText && responseText.trim().length > 0) {
        try {
          result = JSON.parse(responseText);
        } catch (parseError) {
          // If it's not JSON, log the raw response
          console.error('GHL API returned non-JSON response:', {
            status: response.status,
            contentType: response.headers.get('content-type'),
            body: responseText.substring(0, 500) // First 500 chars
          });
          throw new Error(`GHL API returned non-JSON response (${response.status}): ${responseText.substring(0, 200)}`);
        }
      }
      
      if (!response.ok) {
        const errorDetails = {
          status: response.status,
          statusText: response.statusText,
          error: result,
          endpoint: endpoint,
          method: method,
          rawResponse: responseText.substring(0, 500)
        };
        console.error('GHL API Error:', JSON.stringify(errorDetails, null, 2));
        
        // Create a more descriptive error message
        let errorMessage = `GHL API error (${response.status}): `;
        if (result.message) {
          errorMessage += result.message;
        } else if (result.error) {
          errorMessage += JSON.stringify(result.error);
        } else if (result.errors) {
          errorMessage += JSON.stringify(result.errors);
        } else if (responseText) {
          errorMessage += responseText.substring(0, 200);
        } else {
          errorMessage += `No response body (${response.statusText})`;
        }
        
        const apiError = new Error(errorMessage);
        apiError.status = response.status;
        apiError.response = result;
        apiError.rawResponse = responseText;
        
        // Check if we should retry (5xx errors are retryable)
        const isRetryable = response.status >= 500 && response.status < 600;
        if (isRetryable && retryCount < MAX_RETRIES) {
          const delay = RETRY_DELAYS[retryCount];
          console.warn(`⚠️  Retryable error (${response.status}), retrying in ${delay}ms... (attempt ${retryCount + 1}/${MAX_RETRIES})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.makeRequest(method, endpoint, data, retryCount + 1);
        }
        
        throw apiError;
      }
      
      // For empty responses (like 204 No Content), return empty object
      if (!responseText || responseText.trim().length === 0) {
        return {};
      }
      
      // Log the parsed result for debugging
      if (result && Object.keys(result).length > 0) {
        console.log('📋 Parsed GHL API response:', JSON.stringify(result, null, 2));
      }
      
      // Also log raw response text for free-slots endpoint to debug
      if (endpoint && endpoint.includes('free-slots')) {
        console.log('📋 Raw response text for free-slots:', responseText);
        console.log('📋 Response text length:', responseText.length);
        console.log('📋 Response status:', response.status);
      }
      
      return result;
    } catch (error) {
      // Handle timeout
      if (error.name === 'AbortError') {
        console.error('GHL API Request Timeout: Request took longer than 30 seconds');
        
        // Retry on timeout if we haven't exceeded max retries
        if (retryCount < MAX_RETRIES) {
          const delay = RETRY_DELAYS[retryCount];
          console.warn(`⚠️  Request timeout, retrying in ${delay}ms... (attempt ${retryCount + 1}/${MAX_RETRIES})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.makeRequest(method, endpoint, data, retryCount + 1);
        }
        
        const timeoutError = new Error('GHL API request timeout - request took longer than 30 seconds');
        timeoutError.status = 504;
        throw timeoutError;
      }
      
      // Handle network errors (retryable)
      if (error.message && error.message.includes('fetch failed')) {
        console.error('GHL API Network Error:', error.message);
        
        // Retry on network errors if we haven't exceeded max retries
        if (retryCount < MAX_RETRIES) {
          const delay = RETRY_DELAYS[retryCount];
          console.warn(`⚠️  Network error, retrying in ${delay}ms... (attempt ${retryCount + 1}/${MAX_RETRIES})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.makeRequest(method, endpoint, data, retryCount + 1);
        }
        
        const networkError = new Error('GHL API network error - unable to reach GHL servers');
        networkError.status = 503;
        throw networkError;
      }
      
      // For other errors, check if they're retryable (5xx status codes)
      if (error.status && error.status >= 500 && error.status < 600 && retryCount < MAX_RETRIES) {
        const delay = RETRY_DELAYS[retryCount];
        console.warn(`⚠️  Server error (${error.status}), retrying in ${delay}ms... (attempt ${retryCount + 1}/${MAX_RETRIES})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.makeRequest(method, endpoint, data, retryCount + 1);
      }
      
      console.error('GHL API Request Error:', error.message);
      if (error.status) {
        console.error('Status:', error.status);
      }
      if (error.rawResponse) {
        console.error('Raw Response:', error.rawResponse.substring(0, 500));
      }
      throw error;
    }
  }
}

module.exports = GHLClient;

