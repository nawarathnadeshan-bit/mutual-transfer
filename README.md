# Mutual Transfer Finder

A mobile-first Next.js application for Sri Lankan government nurses to find direct, triangle, and square mutual hospital transfers.

## Development authentication

Local development uses dummy nurse profiles instead of Google OAuth or real user data. Select a profile on the landing page to start a local session.

Before using dummy profiles, seed MongoDB:

```bash
npm run seed:hospitals
npm run seed:dev-users
npm run dev
```

Local development uses dummy profiles. On Vercel, dummy profiles can be enabled for Preview deployments by setting `AUTH_DEV_MODE=true` for the Preview environment. This setting is ignored in Production, which continues to use Google sign-in. Use a separate test MongoDB database for Preview deployments.

## Requirements

- Node.js 20 or newer
- A MongoDB database (local MongoDB or MongoDB Atlas)
- A Google Cloud OAuth 2.0 web application

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the values:

   ```bash
   MONGODB_URI=mongodb://127.0.0.1:27017/mutual-transfer
   AUTH_SECRET=replace-with-a-long-random-string
   AUTH_GOOGLE_ID=your-google-oauth-client-id
   AUTH_GOOGLE_SECRET=your-google-oauth-client-secret
   AUTH_DEV_MODE=true
   ```

3. Generate an Auth.js secret:

   ```bash
   npx auth secret
   ```

4. Seed data and start the application:

   ```bash
   npm run seed:hospitals
   npm run seed:dev-users
   npm run dev
   ```

Open `http://localhost:3000`.

## Google OAuth setup

Google OAuth is used only outside development mode.

1. Create a project in Google Cloud Console.
2. Configure the OAuth consent screen.
3. Create an OAuth 2.0 Client ID with application type **Web application**.
4. Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI.
5. Put the client ID and secret in `.env.local`.

For production, add `https://YOUR-DOMAIN/api/auth/callback/google` as another authorized redirect URI.

## Scripts

- `npm run dev` - Start Next.js in development mode
- `npm run build` - Create a production build
- `npm run lint` - Run ESLint
- `npm test` - Run Vitest unit tests
- `npm run seed:hospitals` - Seed or update sample Sri Lankan hospitals
- `npm run seed:dev-users` - Seed sample nurse profiles for local development

## MongoDB

MongoDB Atlas is the recommended hosted option. Add the Atlas connection string to `MONGODB_URI` and allow your deployment IP address or use the appropriate network/VPC configuration.

## Deployment

Deploy the application to Vercel and configure these environment variables:

- `MONGODB_URI`
- `AUTH_SECRET`
- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`

Set `AUTH_TRUST_HOST=true` if required by your hosting environment. Ensure the production Google OAuth callback URI uses the deployed domain.
