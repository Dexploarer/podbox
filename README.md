# P.O.D. Box - Personalized On-chain Dashboard

**P.O.D. Box** is a comprehensive Web3 notification platform that provides users with a unified inbox for all their decentralized applications. Built on Solana with Dialect integration, it offers real-time notifications, cross-app communication, and personalized on-chain experiences.

## 🚀 Features

### Core Functionality
- **Universal Inbox** - One inbox for all Web3 apps
- **Real-time Notifications** - Instant alerts via Dialect
- **Multi-channel Delivery** - Push, Email, Telegram, In-App
- **Wallet-based Authentication** - Connect with any Solana wallet
- **Topic-based Subscriptions** - Subscribe to specific notification categories
- **Priority Levels** - Low, Normal, High, Urgent notification priorities

### Platform Features
- **Admin Dashboard** - Manage users, send notifications, view analytics
- **User Management** - Subscription preferences, notification history
- **App Ecosystem** - Discover and subscribe to Web3 applications
- **Database Integration** - SQLite with Drizzle ORM for local development
- **Mobile Push Notifications** - Firebase FCM integration

### Technical Stack
- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, Shadcn/ui components
- **Blockchain**: Solana, Wallet Adapter
- **Notifications**: Dialect Labs API
- **Database**: SQLite with Bun, Drizzle ORM
- **Runtime**: Bun (faster than Node.js)

## 🛠️ Getting Started

### Prerequisites
- [Bun](https://bun.sh) (recommended) or Node.js 20+
- Solana wallet (Phantom, Solflare, etc.)
- Dialect API credentials

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pod-box
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Set up environment variables**
   ```bash
   cp ENV_SETUP.md .env.local
   # Edit .env.local with your Dialect credentials
   ```

4. **Initialize the database**
   ```bash
   bun run db:seed
   ```

5. **Start the development server**
   ```bash
   bun dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 📋 Environment Setup

Create a `.env.local` file with the following variables:

```env
# Dialect Configuration
NEXT_PUBLIC_DIALECT_API_KEY=your_dialect_api_key_here
NEXT_PUBLIC_DIALECT_APP_ID=your_dialect_app_id_here
NEXT_PUBLIC_DIALECT_DAPP_ADDRESS=your_dapp_address_here

# Admin Configuration
NEXT_PUBLIC_ADMIN_WALLET=your_admin_wallet_address_here

# Firebase Configuration (for push notifications)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Solana Configuration
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

## 🗄️ Database Commands

```bash
# Initialize database with default data
bun run db:seed

# Generate Drizzle migrations
bun run db:generate

# Run migrations
bun run db:migrate

# Open database GUI
bun run db:studio
```

## 📱 Application Structure

### Pages
- **`/`** - Landing page with features and CTA
- **`/dialect-dashboard`** - Main user dashboard
- **`/universal-inbox`** - Unified notification center
- **`/user-management`** - User settings and preferences
- **`/admin`** - Admin dashboard (admin wallets only)
- **`/demo`** - Feature demonstration page

### Key Components
- **`PODBoxPageHeader`** - Unified page headers with navigation
- **`DialectUniversalInbox`** - Main notification inbox
- **`DialectUserSubscriptions`** - User subscription management
- **`DialectAppSubscribers`** - Admin subscriber management
- **`EnhancedSendAlertModal`** - Advanced notification sending

### Database Schema
- **`users`** - User accounts and preferences
- **`apps`** - Web3 applications in ecosystem
- **`user_subscriptions`** - User app subscriptions
- **`notifications`** - All sent notifications
- **`push_tokens`** - Mobile device tokens
- **`admin_actions`** - Admin operation audit trail
- **`platform_metrics`** - Analytics and usage statistics

## 🔧 Development

### Available Scripts
```bash
bun dev          # Start development server
bun build        # Build for production
bun start        # Start production server
bun lint         # Run ESLint
bun format       # Format code with Prettier
bun test         # Run tests
```

### Database Development
```bash
bun run db:studio    # Open Drizzle Studio
bun run db:seed      # Seed with default data
bun run db:generate  # Generate migrations
```

## 🚀 Deployment

### Production Considerations
- Replace SQLite with PostgreSQL/MySQL for production
- Set up proper environment variables
- Configure Firebase for push notifications
- Set up proper admin wallet authentication
- Enable proper error monitoring and logging

### Environment Variables for Production
- All `NEXT_PUBLIC_*` variables for client-side
- Database connection strings
- API keys and secrets
- Admin wallet addresses

## 📚 Documentation

- **[Environment Setup](ENV_SETUP.md)** - Complete environment configuration
- **[Database Setup](DATABASE_SETUP.md)** - Database schema and management
- **[Dialect Integration](DIALECT_SETUP.md)** - Dialect API setup and usage
- **[API Reference](DIALECT_API_REFERENCE.md)** - Complete API documentation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Dialect Labs](https://dialect.to) for notification infrastructure
- [Solana Foundation](https://solana.org) for blockchain platform
- [Bun](https://bun.sh) for fast JavaScript runtime
- [Drizzle ORM](https://orm.drizzle.team) for type-safe database operations
- [Shadcn/ui](https://ui.shadcn.com) for beautiful UI components

---

**P.O.D. Box** - Your Personalized On-chain Dashboard for Web3 notifications 🚀