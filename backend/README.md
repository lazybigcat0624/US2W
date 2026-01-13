# 3L2W Backend API

Backend server for the 3L2W World Cup application with authentication and subscription management.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update the `.env` file with your configuration:
- `PORT`: Server port (default: 3001)
- `JWT_SECRET`: Secret key for JWT tokens (change this in production!)
- `NODE_ENV`: Environment (development/production)

## Running the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:3001` by default.

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create a new user account
  - Body: `{ email: string, password: string }`
  - Returns: `{ token: string, user: { id, email, subscriptionTier } }`

- `POST /api/auth/login` - Login with email and password
  - Body: `{ email: string, password: string }`
  - Returns: `{ token: string, user: { id, email, subscriptionTier } }`

- `GET /api/auth/me` - Get current user info (requires authentication)
  - Headers: `Authorization: Bearer <token>`
  - Returns: `{ id, email, subscriptionTier, subscriptionExpiry }`

### Subscription

- `GET /api/subscription` - Get user's subscription info (requires authentication)
  - Headers: `Authorization: Bearer <token>`
  - Returns: `{ subscriptionTier: string, subscriptionExpiry: string | null }`

- `POST /api/subscription` - Update user's subscription (requires authentication)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ planId: string, isAnnual: boolean }`
  - Returns: `{ subscriptionTier: string, subscriptionExpiry: string }`

### Health Check

- `GET /api/health` - Check if server is running
  - Returns: `{ status: 'ok', message: 'Server is running' }`

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

Tokens are valid for 30 days.

## Data Storage

Currently uses JSON file storage (`data/users.json`). In production, this should be replaced with a proper database (PostgreSQL, MongoDB, etc.).

## CORS

The server is configured to accept requests from any origin. In production, you should restrict this to your specific frontend domains.

## Notes for Mobile Development

- For Android emulator: Use `http://10.0.2.2:3001/api` instead of `localhost`
- For physical device: Use your computer's IP address (e.g., `http://192.168.1.100:3001/api`)
- Update the API_BASE_URL in `android/utils/api.ts` accordingly
