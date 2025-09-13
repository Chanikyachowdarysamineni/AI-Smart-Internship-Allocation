# AI Smart Allocation Backend

TypeScript + Express + MongoDB (Mongoose) backend for the Next.js frontend in `../frontend`.

## Stack
- Express with TypeScript
- MongoDB with Mongoose ODM
- JWT auth (HS256)
- Zod validation
- Multer for file uploads
- Helmet, CORS, Morgan

## Setup

1) Copy env template and edit values

```powershell
Copy-Item .env.example .env
```

2) Install dependencies

```powershell
npm install
```

3) Ensure MongoDB is running locally (Default: `mongodb://127.0.0.1:27017`)

4) Seed some sample data (optional)

```powershell
npm run seed
```

5) Start dev server

```powershell
npm run dev
```

By default, the server listens on `http://localhost:4000` and connects to `MONGODB_URI`.

Ensure your Next.js frontend allows calls to this origin or set `CORS_ORIGIN` to your frontend URL.

## Scripts
- `dev`: Start with hot reload (tsx)
- `build`: Compile TypeScript to `dist/`
- `start`: Run compiled server
- (No Prisma; using Mongoose)
- `seed`: Seed minimal data

## Switching DB
Change `MONGODB_URI` in `.env` to point to your MongoDB server or Atlas cluster.

## Folder Structure
```
src/
  server.ts
  app.ts
  config/
    env.ts
    prisma.ts
  middleware/
    auth.ts
    error.ts
    audit.ts
  routes/
    index.ts
    auth.ts
    users.ts
    opportunities.ts
    applications.ts
    companies.ts
    recommendations.ts
    analytics.ts
    verification.ts
    uploads.ts
  services/
    auth.service.ts
    recommendation.service.ts
  scripts/
    seed.ts
prisma/
  schema.prisma
```

## Notes
- All endpoints are versioned under `/api/v1`.
- JWT header: `Authorization: Bearer <token>`.
- File uploads go to `uploads/` by default; do not commit real files.

## Healthcheck
`GET /api/v1/admin/health` returns basic status.

## License
MIT (project-internal)