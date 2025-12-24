# Phone Number Import Script

This script helps you import your Twilio phone number into Retell.ai programmatically.

## Prerequisites

- Node.js 18+ (for built-in fetch support)
- Twilio phone number configured with SIP trunk
- Retell.ai API key

## Setup

1. **Add environment variables to your `.env` file:**

```env
# Retell.ai Configuration
RETELL_API_KEY=your_retell_api_key_here

# Twilio SIP Configuration
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_SIP_URI=sip:us-east.sip.twilio.com
TWILIO_SIP_USERNAME=optional_username  # Only if using username/password auth
TWILIO_SIP_PASSWORD=optional_password  # Only if using username/password auth
```

2. **Run the script:**

```bash
cd server
node scripts/import-phone-number.js
```

## What the Script Does

1. Validates required environment variables
2. Makes API call to Retell.ai to import the phone number
3. Displays the result (phone number ID, status, etc.)
4. Provides next steps

## Notes

- If you're using **IP whitelisting** in Twilio, you don't need `TWILIO_SIP_USERNAME` or `TWILIO_SIP_PASSWORD`
- If you're using **username/password authentication**, provide both credentials
- The script will show clear error messages if something goes wrong

## Troubleshooting

**Error: RETELL_API_KEY is not set**
- Make sure your `.env` file is in the `server/` directory
- Verify the variable name is exactly `RETELL_API_KEY`

**Error: Phone number already imported**
- The number might already be in Retell.ai
- Check your Retell.ai dashboard

**Error: Invalid SIP URI**
- Verify your Twilio SIP trunk is configured correctly
- Check that the SIP URI matches what's in Twilio console

