# Vercel Deployment Guide

This guide will help you deploy your application to Vercel.

## Prerequisites

1. A Vercel account (sign up at https://vercel.com)
2. Your database connection string (PostgreSQL/Neon)

## Deployment Steps

### 1. Push your code to GitHub (if not already done)

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### 2. Import Project to Vercel

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Vercel will auto-detect the configuration from `vercel.json`

### 3. Configure Environment Variables

Before deploying, add the following environment variable in Vercel:

**Required Environment Variable:**
- `DATABASE_URL` - Your PostgreSQL connection string

To add it:
1. In your Vercel project dashboard, go to **Settings** → **Environment Variables**
2. Add `DATABASE_URL` with your database connection string:
   ```
   postgresql://neondb_owner:npg_G8RnlYFqhpm5@ep-frosty-poetry-aepii9kn-pooler.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require
   ```
3. Make sure to select all environments (Production, Preview, Development)

### 4. Deploy

1. Click **Deploy** in Vercel
2. Wait for the build to complete
3. Your app will be live at `https://your-project.vercel.app`

### 5. Run Database Migrations

After the first deployment, you'll need to ensure your database schema is up to date:

1. Install Vercel CLI: `npm i -g vercel`
2. Link your project: `vercel link`
3. Pull environment variables: `vercel env pull`
4. Run migrations: `npm run db:push`

## Troubleshooting

### Build Errors

If you encounter build errors:
1. Check the build logs in Vercel dashboard
2. Ensure all environment variables are set correctly
3. Make sure your `DATABASE_URL` is accessible from Vercel's servers

### API Routes Not Working

If API routes return 404:
1. Check that `vercel.json` is in the root directory
2. Verify that the `api/index.ts` file exists
3. Check Vercel function logs for errors

### Database Connection Issues

If you can't connect to the database:
1. Verify your database allows connections from Vercel's IP ranges
2. Check that SSL mode is properly configured
3. Ensure the connection string is correct in environment variables

## Project Structure for Vercel

```
├── api/
│   └── index.ts          # Serverless function handler
├── client/               # Frontend React app
├── server/
│   ├── routes.ts         # API routes
│   └── storage.ts        # Database operations
├── shared/
│   └── schema.ts         # Shared types
├── vercel.json           # Vercel configuration
└── package.json
```

## Additional Notes

- The frontend is served as static files from `dist/public`
- All API routes go through the serverless function in `api/index.ts`
- Database connections use connection pooling via Neon serverless
- Function timeout is set to 10 seconds (configurable in `vercel.json`)
