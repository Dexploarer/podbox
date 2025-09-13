# Dialect Alerts Setup

This project integrates with Dialect for sending and receiving notifications. Follow these steps to set up the environment.

## Environment Variables

Create a `.env.local` file in the project root with the following variables:

```env
# Dialect Configuration
NEXT_PUBLIC_DIALECT_DAPP_ADDRESS=2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7
NEXT_PUBLIC_DIALECT_API_KEY=sk_caad9bfss69za9tf0vrdib3v
NEXT_PUBLIC_DIALECT_APP_ID=6a147b05-3092-4833-993b-ad7c8bdefbcb

# Dialect API URL (optional - defaults to https://alerts-api.dial.to)
# Use this if the default API endpoint is incorrect
# NEXT_PUBLIC_DIALECT_API_URL=https://your-correct-api-endpoint.com

# Solana RPC Configuration (optional - defaults to mainnet-beta)
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

## Getting Your Dialect Credentials

1. **Register your dApp** with Dialect at [dialect.to](https://dialect.to)
2. **Obtain your credentials** from the Dialect dashboard:
   - **API Key**: Use for backend authentication (starts with `sk_`)
   - **App ID**: Your application identifier (UUID format)
3. **Replace** the placeholder values with your actual credentials

## Features Implemented

### ✅ **Receiving Alerts**
- Notification bell in header displays incoming alerts
- Uses `@dialectlabs/react-ui` components

### ✅ **Sending Alerts**
- REST API integration for sending notifications
- Manual alert sending via "Send Alert" button
- Automatic alerts on transactions and airdrops
- Topic-based notification categorization

### ✅ **User Management**
- Subscribe/unsubscribe to notification topics
- View notification history
- Mark notifications as read

## API Endpoints Used

- `POST /v2/{appId}/send` - Send notifications
- `GET /v2/{appId}/subscribers` - Get subscribers
- `POST /v2/{appId}/send-batch` - Send batch notifications

## Authentication

The app uses API key authentication with Dialect's REST API. The API key is used for backend authentication and should be kept secure.

## Testing

1. Start the development server: `bun run dev`
2. Connect your wallet
3. Use the "Send Alert" button to test notification sending
4. Perform transactions to see automatic alerts
5. Check the notification bell for incoming alerts

## Troubleshooting

### Common Issues

**"Failed to fetch" Error:**
- This usually means the API endpoint is not reachable or incorrect
- The app will automatically fall back to mock implementation
- Check your internet connection and API endpoint URLs

**"Dialect API key not found":**
- Add `NEXT_PUBLIC_DIALECT_API_KEY` and `NEXT_PUBLIC_DIALECT_APP_ID` to your `.env.local` file
- The app will use mock implementation without the API key

**API Authentication Errors:**
- Ensure your dApp is registered with Dialect
- Verify your API key and App ID are correct
- Check that your dApp address matches the registered one

### Debug Information

The app includes extensive logging to help debug issues:
- Check browser console for detailed API request/response logs
- Look for "Sending notification to:" logs to see the API endpoint
- Check for "Response status:" logs to see HTTP status codes

### Fallback Behavior

If the Dialect API is not available or misconfigured:
- The app automatically falls back to mock implementation
- Mock alerts will show "mock implementation" in the success message
- All functionality remains available for testing

### Getting Help

- Ensure your dApp is registered with Dialect
- Verify your API key and App ID are correct
- Check browser console for API errors
- Make sure your wallet is connected for authentication
- Review the Dialect documentation for the latest API endpoints
