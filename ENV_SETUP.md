# P.O.D. Box Environment Setup

## Database Setup

P.O.D. Box uses SQLite with Bun's built-in database for local development:

1. **Initialize the database:**
   ```bash
   bun run db:seed
   ```

2. **Database commands:**
   ```bash
   bun run db:generate  # Generate Drizzle migrations
   bun run db:migrate   # Run migrations
   bun run db:studio    # Open Drizzle Studio
   bun run db:seed      # Seed with default data
   ```

3. **Database file:** `./podbox.db` (created automatically)

## Required Environment Variables

Create a `.env.local` file in the root directory with the following variables:

### Dialect API Configuration
```bash
NEXT_PUBLIC_DIALECT_API_KEY=your_dialect_api_key_here
NEXT_PUBLIC_DIALECT_APP_ID=your_dialect_app_id_here
NEXT_PUBLIC_DIALECT_DAPP_ADDRESS=your_dapp_address_here
NEXT_PUBLIC_DIALECT_API_URL=https://alerts-api.dial.to
```

### Admin Configuration
```bash
# Single wallet address (singular)
NEXT_PUBLIC_ADMIN_WALLET=8dshTLkMso3rWGzSLT95LAHvJ8qontyjX5GB6uNhmqmX

# OR multiple wallet addresses (plural, comma-separated)
NEXT_PUBLIC_ADMIN_WALLETS=wallet_address_1,wallet_address_2,wallet_address_3
```

### Firebase Configuration (for push notifications)
```bash
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
NEXT_PUBLIC_FIREBASE_VAPID_KEY=your_vapid_key
```

### Solana Configuration
```bash
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

## Setup Instructions

1. **Initialize the database:**
   ```bash
   bun run db:seed
   ```

2. **Create environment file:**
   ```bash
   # Copy the template below to .env.local
   ```

3. **Fill in your actual values:**
   - Get your Dialect API credentials from the Dialect dashboard
   - Add your wallet addresses to the admin list
   - Configure Firebase for push notifications (optional)

4. **Start the development server:**
   ```bash
   bun dev
   ```

## Database Features

P.O.D. Box includes a complete SQLite database with:

- **Users table:** Wallet addresses, admin status, preferences
- **Apps table:** Web3 applications in the ecosystem
- **User subscriptions:** App subscriptions and preferences
- **Notifications:** All sent notifications with metadata
- **Push tokens:** Mobile device tokens for push notifications
- **Admin actions:** Audit trail for admin operations
- **Platform metrics:** Analytics and usage statistics

The database is automatically initialized with default Web3 apps (Jito, Bonk, Sanctum, Drift, Magic Eden) and ready for user registrations.

## Admin Access

To grant admin access to a wallet:

1. Add the wallet address to either `NEXT_PUBLIC_ADMIN_WALLET` (single) or `NEXT_PUBLIC_ADMIN_WALLETS` (multiple)
2. For multiple addresses, separate with commas
3. Restart the development server
4. Connect the wallet to access admin features

Examples:
```bash
# Single admin wallet
NEXT_PUBLIC_ADMIN_WALLET=8dshTLkMso3rWGzSLT95LAHvJ8qontyjX5GB6uNhmqmX

# Multiple admin wallets
NEXT_PUBLIC_ADMIN_WALLETS=8dshTLkMso3rWGzSLT95LAHvJ8qontyjX5GB6uNhmqmX,5XCdQVqopjAoVkNhkXWHmeHNhRS5bPiATUULy8FHDySX
```
