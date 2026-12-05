# GoodHarvest — SDG 2: Zero Hunger

GoodHarvest is a community food-rescue app that helps neighbours and local businesses share safe surplus food with people nearby. A donor posts portions and a pickup window; community members reserve what they need. The live impact panel reports actual portions reserved, active shares, and registered community members.

This is a solo capstone project and a standalone repository. It does not modify or depend on the library-management-system project.

## Features

- Browse and search local food shares; filter by food category.
- Register and log in using JWT-backed accounts.
- Post surplus food with portion counts, pickup details, and an expiry time.
- Reserve available portions; stock changes are protected against overlapping requests in a database transaction.
- Review your own listings and reservations in My activity.
- View live community impact metrics.
- Responsive interface for desktop and mobile.

## Technology

- **Client:** React 18, Vite, React Router
- **API:** NestJS 10, TypeScript, class-validator, Passport JWT
- **Data:** PostgreSQL, Prisma ORM
- **Tests:** Jest unit tests and Supertest e2e test
- **SDG alignment:** UN Sustainable Development Goal 2 — Zero Hunger

## Local setup

Requirements: Node.js 20+, npm, and a PostgreSQL database.

1. Configure the API:

   ```powershell
   cd api
   Copy-Item .env.example .env
   ```

   Set `DATABASE_URL` to your PostgreSQL connection string and replace `JWT_SECRET` with a long random value in `api/.env`.

2. Install, migrate, generate Prisma Client, and seed sample food shares:

   ```powershell
   npm install
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```

3. Start the API in one terminal:

   ```powershell
   npm run start:dev
   ```

   Health endpoint: `http://localhost:3000/api`

4. Configure and run the client in a second terminal:

   ```powershell
   cd ../client
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

   Open the Vite URL (normally `http://localhost:5173`). The client defaults to `http://localhost:3000/api`; set `VITE_API_URL` if the API is elsewhere.

Sample shares use a seeded community account with a randomly generated, undisclosed password. Create your own account in the UI to post or reserve food.

## Tests and builds

Run in `api/`:

```powershell
npm test
npm run test:e2e
npm run build
```

Run in `client/`:

```powershell
npm run build
```

The unit tests cover stock-safe reservation behavior, including exhausted/unknown offers. The e2e test exercises the running Nest HTTP app's health route without requiring a database.

## Screenshots and production URLs

Add current screenshots to `screenshots/` after running the app locally. No production deployment has been performed yet:

- **Client:** not deployed
- **API:** not deployed

See [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment steps and environment variables.
