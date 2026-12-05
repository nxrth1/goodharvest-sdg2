# GoodHarvest deployment

The app is split into `api/` (NestJS + Prisma) and `client/` (React + Vite). Deploy a PostgreSQL database and API first, then deploy the client with the API's public URL.

## API deployment (Render)

1. Create a managed PostgreSQL database and a Render Web Service using the repository root.
2. Set these environment variables on the API service:
   - `DATABASE_URL`: Render's internal PostgreSQL connection string.
   - `JWT_SECRET`: a unique, long random secret; do not use a committed value.
   - `CLIENT_URL`: the exact deployed client origin, including `https://`.
   - `NODE_ENV=production`.
3. Configure the service root directory as `api/`.
4. Build command:

   ```sh
   npm install && npx prisma generate && npm run build
   ```

5. Start command:

   ```sh
   npx prisma migrate deploy && npm run start:prod
   ```

   `migrate deploy` applies only committed migrations. Do not run `prisma migrate dev` against production.
6. Confirm `https://<api-host>/api` returns the GoodHarvest API health response.
7. Optionally seed demo offers once after migration:

   ```sh
   npm run prisma:seed
   ```

## Client deployment (Vercel)

1. Import the same repository into Vercel and set the project root to `client/`.
2. Set `VITE_API_URL` to the deployed API base including `/api`, e.g. `https://<api-host>/api`.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Deploy and verify registration, listing creation, reservation, and My activity.
6. If the deployed origin changes, update the API's `CLIENT_URL` and redeploy the API.

## Deployment notes

- `DATABASE_URL`, `JWT_SECRET`, and live service URLs are environment-specific and must never be committed.
- Prisma Client generation is part of the production build because generated client code is not committed.
- Expired offers stop appearing in the public food board and cannot be reserved.
- No production deployment or production URL is claimed in this submission yet.
